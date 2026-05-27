const nodemailer = require('nodemailer')

// Create transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
})

// Send share notification email
const sendShareNotification = async ({ receiverEmail, ownerName, fileName, fileId, expiryDate, isOneTimeDownload }) => {
    try {
        const accessLink = `http://localhost:5173/access/${fileId}`

        let expiryText = 'No expiry — available indefinitely'
        if (expiryDate) {
            const date = new Date(expiryDate)
            expiryText = `Expires on ${date.toLocaleDateString()} at ${date.toLocaleTimeString()}`
        }

        const mailOptions = {
            from: `"SecureShare" <${process.env.EMAIL_USER}>`,
            to: receiverEmail,
            subject: `${ownerName} shared a file with you on SecureShare`,
            html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
    <div style="max-width:560px;margin:0 auto;padding:40px 20px;">

        <!-- Logo -->
        <div style="text-align:center;margin-bottom:32px;">
            <div style="display:inline-block;background:linear-gradient(135deg,#3b82f6,#6366f1);padding:12px 24px;border-radius:14px;">
                <span style="color:white;font-size:20px;font-weight:800;">🔒 SecureShare</span>
            </div>
        </div>

        <!-- Card -->
        <div style="background:#1e293b;border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:36px;">

            <h2 style="color:white;font-size:22px;font-weight:800;margin:0 0 8px 0;">
                You have a new file! 📁
            </h2>
            <p style="color:#64748b;font-size:15px;margin:0 0 28px 0;">
                <strong style="color:#94a3b8;">${ownerName}</strong> has shared a secure file with you.
            </p>

            <!-- File Info -->
            <div style="background:#0f172a;border:1px solid rgba(255,255,255,0.06);border-radius:14px;padding:20px;margin-bottom:24px;">
                <p style="color:#64748b;font-size:12px;font-weight:600;letter-spacing:0.5px;margin:0 0 6px 0;">FILE NAME</p>
                <p style="color:white;font-size:16px;font-weight:700;margin:0 0 16px 0;">📄 ${fileName}</p>

                <p style="color:#64748b;font-size:12px;font-weight:600;letter-spacing:0.5px;margin:0 0 6px 0;">EXPIRY</p>
                <p style="color:#f97316;font-size:14px;font-weight:600;margin:0 0 16px 0;">⏱ ${expiryText}</p>

                ${isOneTimeDownload ? `
                <div style="background:rgba(249,115,22,0.1);border:1px solid rgba(249,115,22,0.3);border-radius:10px;padding:10px 14px;">
                    <p style="color:#fb923c;font-size:13px;font-weight:700;margin:0;">⚠ One-time download only — download carefully</p>
                </div>
                ` : ''}
            </div>

            <!-- Password Notice -->
            <div style="background:rgba(99,102,241,0.08);border:1px solid rgba(99,102,241,0.2);border-radius:14px;padding:16px;margin-bottom:28px;">
                <p style="color:#a5b4fc;font-size:14px;font-weight:600;margin:0 0 4px 0;">🔑 Password Required</p>
                <p style="color:#64748b;font-size:13px;margin:0;line-height:1.6;">
                    This file is password protected. The sender will share the password with you separately through a secure channel.
                </p>
            </div>

            <!-- Access Button -->
            <div style="text-align:center;">
                <a href="${accessLink}" style="display:inline-block;background:linear-gradient(135deg,#3b82f6,#6366f1);color:white;text-decoration:none;padding:14px 40px;border-radius:12px;font-size:15px;font-weight:700;box-shadow:0 4px 20px rgba(59,130,246,0.35);">
                    Access File →
                </a>
            </div>

            <p style="color:#334155;font-size:12px;text-align:center;margin:24px 0 0 0;">
                Or copy this link: <span style="color:#475569;">${accessLink}</span>
            </p>
        </div>

        <!-- Footer -->
        <div style="text-align:center;margin-top:28px;">
            <p style="color:#1e293b;font-size:12px;margin:0;">
                Secure Cloud-Based File Sharing System · Protected by AES-256 Encryption
            </p>
        </div>

    </div>
</body>
</html>
            `
        }

        await transporter.sendMail(mailOptions)
        console.log(`Share notification sent to ${receiverEmail}`)
        return true

    } catch (error) {
        console.log('Email send failed:', error.message)
        return false
    }
}

// Send group share notification email
const sendGroupShareNotification = async ({ receiverEmail, ownerName, fileNames, groupId, expiryDate, isOneTimeDownload }) => {
    try {
        const accessLink = `http://localhost:5173/shared`

        let expiryText = 'No expiry — available indefinitely'
        if (expiryDate) {
            const date = new Date(expiryDate)
            expiryText = `Expires on ${date.toLocaleDateString()} at ${date.toLocaleTimeString()}`
        }

        const mailOptions = {
            from: `"SecureShare" <${process.env.EMAIL_USER}>`,
            to: receiverEmail,
            subject: `${ownerName} shared ${fileNames.length} files with you on SecureShare`,
            html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
    <div style="max-width:560px;margin:0 auto;padding:40px 20px;">

        <!-- Logo -->
        <div style="text-align:center;margin-bottom:32px;">
            <div style="display:inline-block;background:linear-gradient(135deg,#3b82f6,#6366f1);padding:12px 24px;border-radius:14px;">
                <span style="color:white;font-size:20px;font-weight:800;">🔒 SecureShare</span>
            </div>
        </div>

        <!-- Card -->
        <div style="background:#1e293b;border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:36px;">

            <h2 style="color:white;font-size:22px;font-weight:800;margin:0 0 8px 0;">
                You have ${fileNames.length} new files! 📦
            </h2>
            <p style="color:#64748b;font-size:15px;margin:0 0 28px 0;">
                <strong style="color:#94a3b8;">${ownerName}</strong> has shared a group of files with you.
            </p>

            <!-- File List -->
            <div style="background:#0f172a;border:1px solid rgba(255,255,255,0.06);border-radius:14px;padding:20px;margin-bottom:24px;">
                <p style="color:#64748b;font-size:12px;font-weight:600;letter-spacing:0.5px;margin:0 0 12px 0;">FILES INCLUDED</p>
                ${fileNames.map(name => `
                <div style="display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.04);">
                    <span style="color:#94a3b8;font-size:14px;">📄 ${name}</span>
                </div>
                `).join('')}

                <p style="color:#64748b;font-size:12px;font-weight:600;letter-spacing:0.5px;margin:16px 0 6px 0;">EXPIRY</p>
                <p style="color:#f97316;font-size:14px;font-weight:600;margin:0;">⏱ ${expiryText}</p>

                ${isOneTimeDownload ? `
                <div style="background:rgba(249,115,22,0.1);border:1px solid rgba(249,115,22,0.3);border-radius:10px;padding:10px 14px;margin-top:14px;">
                    <p style="color:#fb923c;font-size:13px;font-weight:700;margin:0;">⚠ One-time download only — download all files carefully</p>
                </div>
                ` : ''}
            </div>

            <!-- Password Notice -->
            <div style="background:rgba(99,102,241,0.08);border:1px solid rgba(99,102,241,0.2);border-radius:14px;padding:16px;margin-bottom:28px;">
                <p style="color:#a5b4fc;font-size:14px;font-weight:600;margin:0 0 4px 0;">🔑 Password Required</p>
                <p style="color:#64748b;font-size:13px;margin:0;line-height:1.6;">
                    This group is password protected. The sender will share the password with you separately through a secure channel.
                </p>
            </div>

            <!-- Access Button -->
            <div style="text-align:center;">
                <a href="${accessLink}" style="display:inline-block;background:linear-gradient(135deg,#3b82f6,#6366f1);color:white;text-decoration:none;padding:14px 40px;border-radius:12px;font-size:15px;font-weight:700;box-shadow:0 4px 20px rgba(59,130,246,0.35);">
                    View Shared Files →
                </a>
            </div>
        </div>

        <!-- Footer -->
        <div style="text-align:center;margin-top:28px;">
            <p style="color:#1e293b;font-size:12px;margin:0;">
                Secure Cloud-Based File Sharing System · Protected by AES-256 Encryption
            </p>
        </div>

    </div>
</body>
</html>
            `
        }

        await transporter.sendMail(mailOptions)
        console.log(`Group share notification sent to ${receiverEmail}`)
        return true

    } catch (error) {
        console.log('Group email send failed:', error.message)
        return false
    }
}


// Send account deletion notification to Admin
const sendAccountDeletionNotification = async ({ userName, userEmail, reason, filesDeleted, sharesDeleted }) => {
    try {
        const mailOptions = {
            from: `"Encrova System" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_USER,
            subject: `⚠️ Account Deleted — ${userName} (${userEmail})`,
            html: `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
    <div style="max-width:560px;margin:0 auto;padding:40px 20px;">

        <!-- Logo -->
        <div style="text-align:center;margin-bottom:28px;">
            <div style="display:inline-block;background:linear-gradient(135deg,#3b82f6,#6366f1);padding:12px 24px;border-radius:14px;">
                <span style="color:white;font-size:18px;font-weight:800;">🔒 Encrova Admin Alert</span>
            </div>
        </div>

        <!-- Alert Banner -->
        <div style="background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.3);border-radius:16px;padding:20px 24px;margin-bottom:24px;text-align:center;">
            <p style="color:#f87171;font-size:20px;font-weight:800;margin:0 0 4px 0;">🗑️ Account Deleted</p>
            <p style="color:#64748b;font-size:13px;margin:0;">A user has permanently deleted their Encrova account</p>
        </div>

        <!-- Card -->
        <div style="background:#1e293b;border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:32px;">

            <!-- User Info -->
            <p style="color:#64748b;font-size:11px;font-weight:700;letter-spacing:0.8px;margin:0 0 8px 0;text-transform:uppercase;">User Details</p>
            <div style="background:#0f172a;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:18px;margin-bottom:20px;">
                <table style="width:100%;border-collapse:collapse;">
                    <tr>
                        <td style="color:#475569;font-size:12px;padding:6px 0;width:120px;">Full Name</td>
                        <td style="color:#e2e8f0;font-size:13px;font-weight:600;padding:6px 0;">${userName}</td>
                    </tr>
                    <tr>
                        <td style="color:#475569;font-size:12px;padding:6px 0;">Email</td>
                        <td style="color:#e2e8f0;font-size:13px;font-weight:600;padding:6px 0;">${userEmail}</td>
                    </tr>
                    <tr>
                        <td style="color:#475569;font-size:12px;padding:6px 0;">Deleted At</td>
                        <td style="color:#e2e8f0;font-size:13px;font-weight:600;padding:6px 0;">${new Date().toLocaleString()}</td>
                    </tr>
                    <tr>
                        <td style="color:#475569;font-size:12px;padding:6px 0;">Files Deleted</td>
                        <td style="color:#f87171;font-size:13px;font-weight:600;padding:6px 0;">${filesDeleted} files</td>
                    </tr>
                    <tr>
                        <td style="color:#475569;font-size:12px;padding:6px 0;">Shares Deleted</td>
                        <td style="color:#f87171;font-size:13px;font-weight:600;padding:6px 0;">${sharesDeleted} records</td>
                    </tr>
                </table>
            </div>

            <!-- Reason -->
            <p style="color:#64748b;font-size:11px;font-weight:700;letter-spacing:0.8px;margin:0 0 8px 0;text-transform:uppercase;">Reason for Leaving</p>
            <div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:12px;padding:16px 20px;margin-bottom:20px;">
                <p style="color:#fca5a5;font-size:15px;font-weight:700;margin:0;">💬 "${reason}"</p>
            </div>

            <!-- Action Note -->
            <div style="background:rgba(59,130,246,0.08);border:1px solid rgba(59,130,246,0.2);border-radius:12px;padding:14px 18px;">
                <p style="color:#93c5fd;font-size:13px;margin:0;line-height:1.6;">
                    📌 <strong>Admin Note:</strong> If this reason indicates a fixable issue with Encrova, consider addressing it to improve the platform and prevent future user loss.
                </p>
            </div>
        </div>

        <!-- Footer -->
        <div style="text-align:center;margin-top:24px;">
            <p style="color:#1e293b;font-size:12px;margin:0;">Encrova — Secure Cloud-Based File Sharing System</p>
        </div>
    </div>
</body>
</html>`
        }

        await transporter.sendMail(mailOptions)
        console.log(`Admin deletion notification sent for ${userEmail}`)
        return true

    } catch (error) {
        console.log('Admin email failed:', error.message)
        return false
    }
}

module.exports = { sendShareNotification, sendGroupShareNotification, sendAccountDeletionNotification }