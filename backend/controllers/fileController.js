const File = require('../models/File');
const AuditLog = require('../models/AuditLog');
const cloudinary = require('../config/cloudinary');
const { encryptFile, decryptFile } = require('../utils/encryption');
const bcrypt = require('bcryptjs');
const streamifier = require('streamifier');
const ShareHistory = require('../models/ShareHistory')
const ShareGroup = require('../models/ShareGroup')
const { sendShareNotification, sendGroupShareNotification } = require('../utils/emailService')

// Upload File
const uploadFile = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: 'No files uploaded' })
        }

        const uploadedFiles = []

        for (const file of req.files) {
            const { encryptedBuffer, encryptionKey, iv } = encryptFile(file.buffer)

            const uploadResult = await new Promise((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    { resource_type: 'raw', folder: 'secureshare' },
                    (error, result) => {
                        if (error) reject(error)
                        else resolve(result)
                    }
                )
                streamifier.createReadStream(encryptedBuffer).pipe(uploadStream)
            })

            const savedFile = await File.create({
                originalName: file.originalname,
                cloudinaryUrl: uploadResult.secure_url,
                cloudinaryPublicId: uploadResult.public_id,
                encryptionKey,
                iv,
                owner: req.user.id
            })

            uploadedFiles.push({
                id: savedFile._id,
                originalName: savedFile.originalName,
                uploadedAt: savedFile.createdAt
            })
        }

        res.status(201).json({ message: 'Files uploaded successfully', files: uploadedFiles })

    } catch (error) {
        res.status(500).json({ message: 'Upload failed', error: error.message })
    }
}

// Get My Files
const getMyFiles = async (req, res) => {
    try {
        const userId = req.user.id
        const files = await File.find({ owner: userId })

        // ✅ Individual share records
        const shareRecords = await ShareHistory.find({ owner: userId }).select('fileId')
        const sharedFileIds = new Set(shareRecords.map(s => s.fileId?.toString()).filter(Boolean))

        // ✅ Group share records — all fileIds inside each group
        const groups = await ShareGroup.find({ owner: userId })
        groups.forEach(g => {
            g.files.forEach(f => sharedFileIds.add(f.fileId?.toString()))
        })

        const filesWithShareStatus = files.map(f => ({
            ...f.toObject(),
            hasShareRecord: sharedFileIds.has(f._id.toString())
        }))

        res.status(200).json({ files: filesWithShareStatus })
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
}

// Get My Groups
const getMyGroups = async (req, res) => {
    try {
        const groups = await ShareGroup.find({ owner: req.user.id })
        res.status(200).json({ groups })
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
}

// Share File
const shareFile = async (req, res) => {
    try {
        const { fileId, receiverEmail, password, expiryHours, isOneTimeDownload } = req.body

        const file = await File.findById(fileId)
        if (!file) return res.status(404).json({ message: 'File not found' })
        if (file.owner.toString() !== req.user.id) return res.status(403).json({ message: 'You are not the owner of this file' })

        const hashedPassword = await bcrypt.hash(password, 10)

        let expiryDate = null
        if (expiryHours && expiryHours !== 0) {
            expiryDate = new Date(Date.now() + expiryHours * 60 * 60 * 1000)
        }

        file.sharedWith.push(receiverEmail)
        file.sharePassword = hashedPassword
        file.expiryDate = expiryDate
        file.isOneTimeDownload = isOneTimeDownload || false
        file.maxDownloads = isOneTimeDownload ? 1 : null
        await file.save()

        await ShareHistory.create({
            fileId: file._id,
            fileName: file.originalName,
            owner: req.user.id,
            sharedWith: receiverEmail,
            sharedOn: new Date(),
            expiryDate,
            isOneTimeDownload: isOneTimeDownload || false,
            maxDownloads: isOneTimeDownload ? 1 : null,
            isRevoked: false
        })

        // Send email notification
        await sendShareNotification({
            receiverEmail,
            ownerName: req.user.email,
            fileName: file.originalName,
            fileId: file._id,
            expiryDate,
            isOneTimeDownload: isOneTimeDownload || false
        })

        res.status(200).json({ message: 'File shared successfully' })

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
}

// Download File
const downloadFile = async (req, res) => {
    try {
        const { fileId } = req.params
        const { password } = req.body

        const file = await File.findById(fileId)
        if (!file) return res.status(404).json({ message: 'File not found' })

        if (file.expiryDate && new Date() > file.expiryDate) {
            await AuditLog.create({ fileId: file._id, fileName: file.originalName, accessedBy: req.user.email, ipAddress: req.ip, status: 'failed', failReason: 'expired' })
            return res.status(403).json({ message: 'This file has expired' })
        }

        const isPasswordCorrect = await bcrypt.compare(password, file.sharePassword)
        if (!isPasswordCorrect) {
            await AuditLog.create({ fileId: file._id, fileName: file.originalName, accessedBy: req.user.email, ipAddress: req.ip, status: 'failed', failReason: 'wrong password' })
            return res.status(403).json({ message: 'Incorrect password' })
        }

        if (file.isOneTimeDownload && file.downloadCount >= file.maxDownloads) {
            await AuditLog.create({ fileId: file._id, fileName: file.originalName, accessedBy: req.user.email, ipAddress: req.ip, status: 'failed', failReason: 'limit reached' })
            return res.status(403).json({ message: 'Download limit reached' })
        }

        const isOwner = file.owner.toString() === req.user.id
        const isSharedWith = file.sharedWith.includes(req.user.email)
        if (!isOwner && !isSharedWith) {
            await AuditLog.create({ fileId: file._id, fileName: file.originalName, accessedBy: req.user.email, ipAddress: req.ip, status: 'failed', failReason: 'unauthorized' })
            return res.status(403).json({ message: 'You are not authorized to access this file' })
        }

        const response = await fetch(file.cloudinaryUrl)
        const arrayBuffer = await response.arrayBuffer()
        const encryptedBuffer = Buffer.from(arrayBuffer)
        const decryptedBuffer = decryptFile(encryptedBuffer, file.encryptionKey, file.iv)

        await AuditLog.create({ fileId: file._id, fileName: file.originalName, accessedBy: req.user.email, ipAddress: req.ip, status: 'success', failReason: null })

        file.downloadCount += 1
        await file.save()

        res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`)
        res.setHeader('Content-Type', 'application/octet-stream')
        res.send(decryptedBuffer)

    } catch (error) {
        res.status(500).json({ message: 'Download failed', error: error.message })
    }
}

// Delete File
const deleteFile = async (req, res) => {
    try {
        const { fileId } = req.params
        const file = await File.findById(fileId)
        if (!file) return res.status(404).json({ message: 'File not found' })
        if (file.owner.toString() !== req.user.id) return res.status(403).json({ message: 'You are not the owner of this file' })

        await cloudinary.uploader.destroy(file.cloudinaryPublicId, { resource_type: 'raw' })
        await File.findByIdAndDelete(fileId)

        res.status(200).json({ message: 'File deleted successfully' })

    } catch (error) {
        res.status(500).json({ message: 'Delete failed', error: error.message })
    }
}

// Get Files Shared With Me
const getSharedWithMe = async (req, res) => {
    try {
        const files = await File.find({ sharedWith: req.user.email }).populate('owner', 'name email')
        res.status(200).json({ files })
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
}

// Get Activity Logs For A File
const getFileLogs = async (req, res) => {
    try {
        const { fileId } = req.params
        const file = await File.findById(fileId)
        if (!file) return res.status(404).json({ message: 'File not found' })
        if (file.owner.toString() !== req.user.id) return res.status(403).json({ message: 'You are not the owner of this file' })

        const logs = await AuditLog.find({ fileId }).sort({ accessedAt: -1 })
        res.status(200).json({ logs })

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
}

// Get All Logs — Admin Only
const getAllLogs = async (req, res) => {
    try {
        const logs = await AuditLog.find().sort({ accessedAt: -1 })
        res.status(200).json({ logs })
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
}

// Get Dashboard Stats
const getDashboardStats = async (req, res) => {
    try {
        const userId = req.user.id
        const files = await File.find({ owner: userId })
        const totalFiles = files.length

        // ✅ Downloads from AuditLog (accurate)
        const fileIds = files.map(f => f._id)
        const totalDownloads = await AuditLog.countDocuments({ fileId: { $in: fileIds }, status: 'success' })

        // ✅ filesShared = unique files ever shared (from ShareHistory, includes expired/revoked)
        // Uses ShareHistory so expired files are still counted correctly
        const shareRecords = await ShareHistory.find({ owner: userId }).select('fileId')
        const sharedFileIds = new Set(shareRecords.map(s => s.fileId?.toString()).filter(Boolean))
        const filesShared = sharedFileIds.size

        const expiringSoon = files.filter(f => {
            if (!f.expiryDate) return false
            const diff = new Date(f.expiryDate) - new Date()
            return diff > 0 && diff < 24 * 60 * 60 * 1000
        }).length

        res.status(200).json({ totalFiles, totalDownloads, filesShared, expiringSoon })

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
}

// Get File Info
const getFileInfo = async (req, res) => {
    try {
        const { fileId } = req.params
        const file = await File.findById(fileId).populate('owner', 'name')
        if (!file) return res.status(404).json({ message: 'File not found' })

        res.status(200).json({
            originalName: file.originalName,
            ownerName: file.owner?.name,
            sharedOn: file.updatedAt,
            expiryDate: file.expiryDate,
            isOneTimeDownload: file.isOneTimeDownload,
            downloadCount: file.downloadCount,
            maxDownloads: file.maxDownloads
        })

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
}

// Revoke Access — Individual File
const revokeAccess = async (req, res) => {
    try {
        const { fileId } = req.params
        const { email, password } = req.body

        const file = await File.findById(fileId)
        if (!file) return res.status(404).json({ message: 'File not found' })
        if (file.owner.toString() !== req.user.id) return res.status(403).json({ message: 'You are not the owner' })

        const isPasswordCorrect = await bcrypt.compare(password, file.sharePassword)
        if (!isPasswordCorrect) return res.status(403).json({ message: 'Incorrect password' })

        if (!file.sharedWith.includes(email)) return res.status(404).json({ message: 'This email does not have access' })

        file.sharedWith = file.sharedWith.filter(e => e !== email)
        await file.save()

        await ShareHistory.findOneAndUpdate(
            { fileId: file._id, sharedWith: email },
            { isRevoked: true }
        )

        await ShareGroup.updateMany(
            { 'files.fileId': file._id, sharedWith: email },
            { isRevoked: true }
        )

        res.status(200).json({ message: 'Access revoked successfully' })

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
}

// Revoke Entire Group
const revokeGroup = async (req, res) => {
    try {
        const { groupId } = req.params
        const { password } = req.body

        const group = await ShareGroup.findById(groupId)
        if (!group) return res.status(404).json({ message: 'Group not found' })
        if (group.owner.toString() !== req.user.id) return res.status(403).json({ message: 'You are not the owner' })

        const isPasswordCorrect = await bcrypt.compare(password, group.sharePassword)
        if (!isPasswordCorrect) return res.status(403).json({ message: 'Incorrect password' })

        group.isRevoked = true
        await group.save()

        await ShareHistory.findOneAndUpdate(
            { fileId: group.files[0]?.fileId, sharedWith: group.sharedWith },
            { isRevoked: true }
        )

        res.status(200).json({ message: 'Group access revoked successfully' })

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
}

// Revoke Single File From Group
const revokeFileFromGroup = async (req, res) => {
    try {
        const { groupId, fileId } = req.params
        const { password } = req.body

        const group = await ShareGroup.findById(groupId)
        if (!group) return res.status(404).json({ message: 'Group not found' })
        if (group.owner.toString() !== req.user.id) return res.status(403).json({ message: 'You are not the owner' })

        const isPasswordCorrect = await bcrypt.compare(password, group.sharePassword)
        if (!isPasswordCorrect) return res.status(403).json({ message: 'Incorrect password' })

        const fileExists = group.files.find(f => f.fileId.toString() === fileId)
        if (!fileExists) return res.status(404).json({ message: 'File not found in this group' })

        // Remove that file from the group files array
        group.files = group.files.filter(f => f.fileId.toString() !== fileId)
        await group.save()

        res.status(200).json({ message: 'File removed from group successfully' })

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
}

// Get Download History
const getDownloadHistory = async (req, res) => {
    try {
        const logs = await AuditLog.find({ accessedBy: req.user.email, status: 'success' }).sort({ accessedAt: -1 })

        const history = await Promise.all(logs.map(async (log) => {
            let ownerName = 'Unknown'
            try {
                const file = await File.findById(log.fileId).populate('owner', 'name')
                if (file && file.owner) {
                    ownerName = file.owner.name
                } else {
                    const shareRecord = await ShareHistory.findOne({ fileId: log.fileId, sharedWith: req.user.email }).populate('owner', 'name')
                    if (shareRecord && shareRecord.owner) ownerName = shareRecord.owner.name
                }
            } catch (e) { ownerName = 'Unknown' }

            return { fileName: log.fileName, fileId: log.fileId, downloadedAt: log.accessedAt, ownerName }
        }))

        res.status(200).json({ history })
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
}

// Get Share History
const getShareHistory = async (req, res) => {
    try {
        const history = await ShareHistory.find({ owner: req.user.id }).sort({ sharedOn: -1 })

        const grouped = {}
        for (const record of history) {
            const key = record.fileName
            if (!grouped[key]) {
                grouped[key] = {
                    fileId: record.fileId,
                    fileName: record.fileName,
                    expiryDate: record.expiryDate,
                    isOneTimeDownload: record.isOneTimeDownload,
                    sharedOn: record.sharedOn,
                    status: record.expiryDate && new Date() > new Date(record.expiryDate) ? 'Expired' : 'Active',
                    receivers: []
                }
            }

            const downloads = await AuditLog.countDocuments({ fileId: record.fileId, accessedBy: record.sharedWith, status: 'success' })
            grouped[key].receivers.push({ email: record.sharedWith, downloads, isRevoked: record.isRevoked, sharedOn: record.sharedOn })
        }

        res.status(200).json({ shareHistory: Object.values(grouped) })
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
}

// Share Multiple Files As Group
const shareFileGroup = async (req, res) => {
    try {
        const { fileIds, receiverEmail, password, expiryHours, isOneTimeDownload } = req.body

        const files = await File.find({ _id: { $in: fileIds }, owner: req.user.id })
        if (files.length !== fileIds.length) return res.status(403).json({ message: 'Some files do not belong to you' })

        const hashedPassword = await bcrypt.hash(password, 10)

        let expiryDate = null
        if (expiryHours && expiryHours !== 0) {
            expiryDate = new Date(Date.now() + expiryHours * 60 * 60 * 1000)
        }

        const group = await ShareGroup.create({
            files: files.map(f => ({ fileId: f._id, fileName: f.originalName })),
            owner: req.user.id,
            sharedWith: receiverEmail,
            sharePassword: hashedPassword,
            expiryDate,
            isOneTimeDownload: isOneTimeDownload || false,
            maxDownloads: isOneTimeDownload ? 1 : null,
            downloadCount: 0,
            isRevoked: false
        })

        // ✅ Create ShareHistory for EVERY file in the group
        // This ensures all files appear in filter and stats correctly
        await ShareHistory.insertMany(files.map(f => ({
            fileId: f._id,
            fileName: f.originalName,
            owner: req.user.id,
            sharedWith: receiverEmail,
            sharedOn: new Date(),
            expiryDate,
            isOneTimeDownload: isOneTimeDownload || false,
            maxDownloads: isOneTimeDownload ? 1 : null,
            isRevoked: false
        })))

        // Send group email notification
        await sendGroupShareNotification({
            receiverEmail,
            ownerName: req.user.email,
            fileNames: files.map(f => f.originalName),
            groupId: group._id,
            expiryDate,
            isOneTimeDownload: isOneTimeDownload || false
        })

        res.status(201).json({
            message: 'Files shared successfully as group',
            groupId: group._id
        })

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
}

// Get Groups Shared With Me
const getGroupsSharedWithMe = async (req, res) => {
    try {
        const groups = await ShareGroup.find({ sharedWith: req.user.email }).populate('owner', 'name')
        res.status(200).json({ groups })
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
}

// Download Group
const downloadGroup = async (req, res) => {
    try {
        const { groupId } = req.params
        const { password } = req.body

        const group = await ShareGroup.findById(groupId)
        if (!group) return res.status(404).json({ message: 'Group not found' })
        if (group.isRevoked) return res.status(403).json({ message: 'Access to this group has been revoked' })
        if (group.expiryDate && new Date() > group.expiryDate) return res.status(403).json({ message: 'This shared group has expired' })

        const isPasswordCorrect = await bcrypt.compare(password, group.sharePassword)
        if (!isPasswordCorrect) return res.status(403).json({ message: 'Incorrect password' })

        if (group.isOneTimeDownload && group.downloadCount >= group.maxDownloads) return res.status(403).json({ message: 'Download limit reached' })
        if (group.sharedWith !== req.user.email) return res.status(403).json({ message: 'Unauthorized' })

        const decryptedFiles = []
        for (const fileRef of group.files) {
            const file = await File.findById(fileRef.fileId)
            if (!file) continue

            const response = await fetch(file.cloudinaryUrl)
            const arrayBuffer = await response.arrayBuffer()
            const encryptedBuffer = Buffer.from(arrayBuffer)
            const decryptedBuffer = decryptFile(encryptedBuffer, file.encryptionKey, file.iv)

            decryptedFiles.push({ name: file.originalName, buffer: decryptedBuffer.toString('base64') })

            await AuditLog.create({ fileId: file._id, fileName: file.originalName, accessedBy: req.user.email, ipAddress: req.ip, status: 'success', failReason: null })

            file.downloadCount += 1
            await file.save()
        }

        group.downloadCount += 1
        await group.save()

        res.status(200).json({ files: decryptedFiles })

    } catch (error) {
        res.status(500).json({ message: 'Download failed', error: error.message })
    }
}


// Admin Stats — for admin panel graphs
const getAdminStats = async (req, res) => {
    try {
        const User = require('../models/user')
        const DeletedAccount = require('../models/DeletedAccount')

        // Total users
        const totalUsers = await User.countDocuments()
        const users = await User.find().select('name email role createdAt').sort({ createdAt: -1 })

        // All files
        const allFiles = await File.find().populate('owner', 'name email')
        const totalFiles = allFiles.length

        // ✅ Use ShareHistory + ShareGroup for accurate shared count (not affected by expiry)
        const allShareRecords = await ShareHistory.find().select('fileId')
        const allSharedFileIds = new Set(allShareRecords.map(s => s.fileId?.toString()).filter(Boolean))
        const allGroups2 = await ShareGroup.find().select('files')
        allGroups2.forEach(g => g.files.forEach(f => allSharedFileIds.add(f.fileId?.toString())))

        const sharedFiles = allFiles.filter(f => allSharedFileIds.has(f._id.toString())).length
        const unsharedFiles = totalFiles - sharedFiles

        // Per user sharing details
        const shareDetails = await Promise.all(users.map(async (u) => {
            const userFiles = allFiles.filter(f => f.owner?._id?.toString() === u._id.toString())
            const userShareRecords = await ShareHistory.find({ owner: u._id }).select('fileId')
            const userSharedIds = new Set(userShareRecords.map(s => s.fileId?.toString()).filter(Boolean))
            const userGroups = await ShareGroup.find({ owner: u._id }).select('files')
            userGroups.forEach(g => g.files.forEach(f => userSharedIds.add(f.fileId?.toString())))
            const userSharedFiles = userFiles.filter(f => userSharedIds.has(f._id.toString())).length
            const userUnsharedFiles = userFiles.length - userSharedFiles
            const allUserShares = await ShareHistory.find({ owner: u._id })
            return {
                name: u.name,
                email: u.email,
                role: u.role,
                joinedOn: u.createdAt,
                totalFiles: userFiles.length,
                sharedFiles: userSharedFiles,
                unsharedFiles: userUnsharedFiles,
                totalShares: allUserShares.length,
                activeShares: allUserShares.filter(s => !s.isRevoked).length,
            }
        }))

        // Deleted accounts
        const deletedAccounts = await DeletedAccount.find().sort({ deletedAt: -1 })

        res.status(200).json({
            totalUsers,
            users,
            totalFiles,
            sharedFiles,
            unsharedFiles,
            shareDetails,
            deletedAccounts,
            totalDeletedAccounts: deletedAccounts.length
        })

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message })
    }
}

module.exports = {
    uploadFile,
    getMyFiles,
    getMyGroups,
    shareFile,
    downloadFile,
    deleteFile,
    getSharedWithMe,
    getFileLogs,
    getAllLogs,
    getDashboardStats,
    getFileInfo,
    revokeAccess,
    revokeGroup,
    revokeFileFromGroup,
    getDownloadHistory,
    getShareHistory,
    shareFileGroup,
    getGroupsSharedWithMe,
    downloadGroup,
    getAdminStats
}