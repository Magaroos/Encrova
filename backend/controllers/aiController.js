const { getChatbotResponse, checkPasswordStrength } = require('../utils/aiService')
const File = require('../models/File')
const ShareHistory = require('../models/ShareHistory')
const ShareGroup = require('../models/ShareGroup')
const AuditLog = require('../models/AuditLog')
const User = require('../models/user')

// Helper: check if question is about user's data
const isDataQuestion = (message) => {
    const keywords = [
        'file', 'share', 'shared', 'upload', 'download', 'expir', 'revok',
        'group', 'access', 'history', 'log', 'recent', 'last', 'latest',
        'how many', 'count', 'total', 'who', 'which', 'when', 'my', 'me',
        'dayalan', 'send', 'sent', 'gave', 'receiver', 'activity', 'stats'
    ]
    const lower = message.toLowerCase()
    return keywords.some(k => lower.includes(k))
}

// Chatbot — with MongoDB context
const chatbot = async (req, res) => {
    try {
        const { message, history } = req.body
        const userId = req.user?.id  // optional — only available if logged in

        if (!message) {
            return res.status(400).json({ message: 'Message is required' })
        }

        let userContext = null

        // Only fetch DB data if user is logged in AND question is about their data
        if (userId && isDataQuestion(message)) {
            try {
                const now = new Date()

                // Fetch all user data in parallel
                const [files, shareHistory, shareGroups, auditLogs, user] = await Promise.all([
                    File.find({ owner: userId })
                        .select('originalName downloadCount expiryDate sharedWith isOneTimeDownload createdAt isRevoked')
                        .sort({ createdAt: -1 })
                        .limit(8),

                    ShareHistory.find({ owner: userId })
                        .select('fileName sharedWith sharedOn expiryDate isRevoked isOneTimeDownload')
                        .sort({ sharedOn: -1 })
                        .limit(8),

                    ShareGroup.find({ owner: userId })
                        .select('files sharedWith expiryDate isRevoked downloadCount createdAt')
                        .sort({ createdAt: -1 })
                        .limit(5),

                    AuditLog.find({
                        fileId: { $in: (await File.find({ owner: userId }).select('_id')).map(f => f._id) }
                    })
                        .select('fileName accessedBy accessedAt status failReason ipAddress')
                        .sort({ accessedAt: -1 })
                        .limit(8),

                    User.findById(userId).select('name email role createdAt')
                ])

                // Build clean context summary for AI
                const expiringSoon = files.filter(f =>
                    f.expiryDate && new Date(f.expiryDate) > now &&
                    new Date(f.expiryDate) < new Date(now.getTime() + 24 * 60 * 60 * 1000)
                )

                const activeShares = shareHistory.filter(s => !s.isRevoked)
                const revokedShares = shareHistory.filter(s => s.isRevoked)
                const totalDownloads = files.reduce((sum, f) => sum + (f.downloadCount || 0), 0)

                userContext = {
                    user: {
                        name: user?.name,
                        email: user?.email,
                        role: user?.role,
                        memberSince: user?.createdAt
                    },
                    stats: {
                        totalFiles: files.length,
                        totalShares: shareHistory.length,
                        activeShares: activeShares.length,
                        revokedShares: revokedShares.length,
                        totalGroups: shareGroups.length,
                        totalDownloads,
                        expiringSoonCount: expiringSoon.length
                    },
                    recentFiles: files.slice(0, 10).map(f => ({
                        name: f.originalName,
                        downloads: f.downloadCount,
                        expiry: f.expiryDate ? new Date(f.expiryDate).toLocaleString() : 'No expiry',
                        sharedWith: f.sharedWith,
                        uploadedOn: new Date(f.createdAt).toLocaleString(),
                        oneTimeDownload: f.isOneTimeDownload
                    })),
                    recentShares: shareHistory.slice(0, 10).map(s => ({
                        fileName: s.fileName,
                        sharedTo: s.sharedWith,
                        sharedOn: new Date(s.sharedOn).toLocaleString(),
                        expiry: s.expiryDate ? new Date(s.expiryDate).toLocaleString() : 'No expiry',
                        revoked: s.isRevoked,
                        oneTimeDownload: s.isOneTimeDownload
                    })),
                    groups: shareGroups.slice(0, 5).map(g => ({
                        files: g.files.map(f => f.fileName),
                        sharedTo: g.sharedWith,
                        expiry: g.expiryDate ? new Date(g.expiryDate).toLocaleString() : 'No expiry',
                        revoked: g.isRevoked,
                        downloads: g.downloadCount,
                        createdOn: new Date(g.createdAt).toLocaleString()
                    })),
                    expiringSoon: expiringSoon.map(f => ({
                        name: f.originalName,
                        expiry: new Date(f.expiryDate).toLocaleString()
                    })),
                    recentActivity: auditLogs.slice(0, 10).map(a => ({
                        file: a.fileName,
                        accessedBy: a.accessedBy,
                        accessedAt: new Date(a.accessedAt).toLocaleString(),
                        status: a.status,
                        failReason: a.failReason || null,
                        ip: a.ipAddress
                    }))
                }

            } catch (dbError) {
                console.log('DB fetch error:', dbError.message)
                // Continue without context if DB fetch fails
            }
        }

        const response = await getChatbotResponse(message, history || [], userContext)
        res.status(200).json({ response })

    } catch (error) {
        res.status(500).json({ message: 'AI error', error: error.message })
    }
}

// Password Strength
const passwordStrength = async (req, res) => {
    try {
        const { password } = req.body

        if (!password) {
            return res.status(400).json({ message: 'Password is required' })
        }

        const result = await checkPasswordStrength(password)
        res.status(200).json(result)

    } catch (error) {
        res.status(500).json({ message: 'AI error', error: error.message })
    }
}

module.exports = { chatbot, passwordStrength }