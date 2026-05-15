const Groq = require('groq-sdk')

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
})

// Base system context about Encrova platform
const BASE_CONTEXT = `You are an AI assistant for Encrova — a secure cloud-based file sharing platform built with the MERN stack.

About Encrova:
- Files are encrypted with AES-256 military-grade encryption before being stored in Cloudinary cloud storage
- Files can be shared with password protection, expiry time (1h/24h/7days/no expiry), and one-time download option
- Every download attempt is logged with timestamp, IP address, and result (success/failed + reason)
- Users can revoke access at any time for individual files or entire groups
- Files can be shared individually or as groups (multiple files under one password)
- JWT (JSON Web Token) is used for authentication
- bcrypt is used for password hashing — passwords are never stored in plain text
- A cron job automatically deletes expired files from both cloud and database every hour
- Admin users can view all activity logs across the entire system
- Role-based access control — User and Admin roles

Key Features:
- Upload single or multiple files
- Share with password, expiry, one-time download limit
- Group file sharing — multiple files under one password
- Access revocation for individual files or groups
- Audit logs showing who accessed what, when, from which IP, and why it failed
- Share history and download history permanently recorded
- Dashboard with statistics (total files, downloads, shared, expiring soon)
- Notification badge for new shared files
- Email notifications when files are shared
- AI chatbot assistant (that's you!)
- AI password strength checker on the share and register page

Security algorithms used:
- AES-256-CBC for file encryption
- bcrypt for password hashing
- JWT (RFC 7519) for authentication tokens
- RBAC (Role-Based Access Control) for authorization
- node-cron for scheduled auto-cleanup of expired files

Keep answers concise, clear, and friendly. Maximum 4-5 sentences per answer.
If asked about something completely unrelated to Encrova or file security, politely redirect to Encrova topics.`

// Chatbot response — accepts optional userContext from MongoDB
const getChatbotResponse = async (message, history = [], userContext = null) => {
    try {
        let systemPrompt = BASE_CONTEXT

        if (userContext) {
            systemPrompt += `

========================================
CURRENT USER'S LIVE DATA FROM DATABASE
========================================
User: ${userContext.user.name} (${userContext.user.email}) — Role: ${userContext.user.role}
Member since: ${new Date(userContext.user.memberSince).toLocaleDateString()}

STATISTICS:
- Total files uploaded: ${userContext.stats.totalFiles}
- Total shares made: ${userContext.stats.totalShares}
- Active shares: ${userContext.stats.activeShares}
- Revoked shares: ${userContext.stats.revokedShares}
- Group shares: ${userContext.stats.totalGroups}
- Total downloads across all files: ${userContext.stats.totalDownloads}
- Files expiring in next 24 hours: ${userContext.stats.expiringSoonCount}

RECENT FILES (latest first):
${userContext.recentFiles.length > 0
    ? userContext.recentFiles.map((f, i) =>
        `${i + 1}. "${f.name}" — uploaded ${f.uploadedOn} — ${f.downloads} downloads — expiry: ${f.expiry}${f.sharedWith?.length ? ` — shared with: ${f.sharedWith.join(', ')}` : ''}`
    ).join('\n')
    : 'No files uploaded yet.'}

RECENT SHARE HISTORY (latest first):
${userContext.recentShares.length > 0
    ? userContext.recentShares.map((s, i) =>
        `${i + 1}. "${s.fileName}" shared to ${s.sharedTo} on ${s.sharedOn} — expiry: ${s.expiry} — revoked: ${s.revoked ? 'Yes' : 'No'}`
    ).join('\n')
    : 'No shares made yet.'}

GROUP SHARES:
${userContext.groups.length > 0
    ? userContext.groups.map((g, i) =>
        `${i + 1}. Files: [${g.files.join(', ')}] shared to ${g.sharedTo} on ${g.createdOn} — expiry: ${g.expiry} — revoked: ${g.revoked ? 'Yes' : 'No'} — downloads: ${g.downloads}`
    ).join('\n')
    : 'No group shares yet.'}

FILES EXPIRING SOON (next 24 hours):
${userContext.expiringSoon.length > 0
    ? userContext.expiringSoon.map(f => `- "${f.name}" expires at ${f.expiry}`).join('\n')
    : 'No files expiring soon.'}

RECENT ACCESS ACTIVITY (audit logs):
${userContext.recentActivity.length > 0
    ? userContext.recentActivity.map((a, i) =>
        `${i + 1}. "${a.file}" accessed by ${a.accessedBy} at ${a.accessedAt} — status: ${a.status}${a.failReason ? ` (reason: ${a.failReason})` : ''} — IP: ${a.ip}`
    ).join('\n')
    : 'No activity logs yet.'}

========================================
Use this real data to answer the user's questions accurately and specifically.
Always refer to actual file names, dates, and emails from the data above.
If the user asks about a specific person (e.g. "dayalan"), search the share history for their email or name.
========================================`
        }

        const messages = [
            { role: 'system', content: systemPrompt },
            ...history,
            { role: 'user', content: message }
        ]

        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages,
            max_tokens: 250,
            temperature: 0.5
        })

        return completion.choices[0]?.message?.content || 'Sorry I could not generate a response.'

    } catch (error) {
        console.log('Chatbot error:', error.message)
        if (error.message?.includes('429')) {
            return 'You are asking too fast! Please wait 10 seconds and try again.'
        }
        return 'Sorry I am having trouble responding right now. Please try again.'
    }
}

// Password strength checker
const checkPasswordStrength = async (password) => {
    try {
        const prompt = `Analyse this share password for a secure file sharing system: "${password}"

Rate it as exactly one of: WEAK, MEDIUM, or STRONG

Respond in this exact JSON format only, nothing else:
{
  "strength": "WEAK" or "MEDIUM" or "STRONG",
  "score": number from 1 to 10,
  "tip": "one short improvement tip under 15 words" or null if STRONG,
  "color": "#ef4444" for WEAK, "#f97316" for MEDIUM, "#22c55e" for STRONG
}`

        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                { role: 'system', content: 'You are a password security analyser. Always respond with valid JSON only. No extra text.' },
                { role: 'user', content: prompt }
            ],
            max_tokens: 150,
            temperature: 0.3
        })

        const text = completion.choices[0]?.message?.content?.trim() || ''
        const cleaned = text.replace(/```json|```/g, '').trim()
        return JSON.parse(cleaned)

    } catch (error) {
        console.log('Password check error:', error.message)
        return {
            strength: 'MEDIUM',
            score: 5,
            tip: 'Add numbers and special characters for better security',
            color: '#f97316'
        }
    }
}

module.exports = { getChatbotResponse, checkPasswordStrength }