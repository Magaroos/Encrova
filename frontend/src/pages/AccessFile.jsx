import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'

const AccessFile = () => {
    const { fileId } = useParams()
    const { user } = useAuth()
    const navigate = useNavigate()
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)
    const [fileInfo, setFileInfo] = useState(null)
    const [currentTime, setCurrentTime] = useState(new Date())

    useEffect(() => {
        fetchFileInfo()
        const interval = setInterval(() => setCurrentTime(new Date()), 1000)
        return () => clearInterval(interval)
    }, [])

    const fetchFileInfo = async () => {
        try {
            const res = await axios.get(`/files/info/${fileId}`)
            setFileInfo(res.data)
        } catch (err) {
            console.log(err)
        }
    }

    const getCountdown = () => {
        if (!fileInfo?.expiryDate) return null
        const diff = new Date(fileInfo.expiryDate) - currentTime
        if (diff <= 0) return { text: 'Expired', color: '#ef4444', expired: true }
        const hours = Math.floor(diff / (1000 * 60 * 60))
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
        const seconds = Math.floor((diff % (1000 * 60)) / 1000)
        const color = hours < 1 ? '#ef4444' : hours < 6 ? '#f97316' : '#eab308'
        return { text: `${hours}h ${minutes}m ${seconds}s remaining`, color, expired: false }
    }

    const isExpired = () => fileInfo?.expiryDate && new Date() > new Date(fileInfo.expiryDate)
    const isLimitReached = () => fileInfo?.isOneTimeDownload && fileInfo?.downloadCount >= fileInfo?.maxDownloads
    const isBlocked = () => isExpired() || isLimitReached()

    const handleDownload = async (e) => {
        e.preventDefault()
        if (!user) { navigate('/login'); return }
        setLoading(true)
        setError('')
        try {
            const res = await axios.post(`/files/download/${fileId}`, { password }, { responseType: 'blob' })
            const url = window.URL.createObjectURL(new Blob([res.data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', fileInfo?.originalName || 'securefile')
            document.body.appendChild(link)
            link.click()
            link.remove()
            setSuccess(true)
            fetchFileInfo()
        } catch (err) {
            const text = await err.response?.data?.text()
            const parsed = JSON.parse(text)
            setError(parsed?.message || 'Download failed')
        } finally {
            setLoading(false)
        }
    }

    const expiry = getCountdown()

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '24px', position: 'relative'
        }}>
            {/* Background blobs */}
            <div style={{ position: 'fixed', top: '10%', left: '10%', width: '300px', height: '300px', background: 'rgba(59,130,246,0.07)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />
            <div style={{ position: 'fixed', bottom: '10%', right: '10%', width: '350px', height: '350px', background: 'rgba(99,102,241,0.07)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

            <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 10 }}>

                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '8px' }}>
                        <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 16px rgba(59,130,246,0.4)' }}>
                            <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                        </div>
                        <span style={{ color: 'white', fontWeight: '800', fontSize: '18px' }}>Encrova</span>
                    </div>
                    <p style={{ color: '#475569', fontSize: '13px', margin: 0 }}>Secure File Access</p>
                </div>

                {/* Card */}
                <div style={{
                    background: 'rgba(255,255,255,0.05)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '24px', padding: '32px',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.4)'
                }}>
                    {/* Header Icon */}
                    <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                        <div style={{
                            width: '64px', height: '64px',
                            background: isBlocked() ? 'rgba(239,68,68,0.15)' : 'linear-gradient(135deg, #3b82f6, #6366f1)',
                            borderRadius: '18px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 14px',
                            boxShadow: isBlocked() ? 'none' : '0 0 30px rgba(59,130,246,0.35)',
                            border: isBlocked() ? '1px solid rgba(239,68,68,0.3)' : 'none'
                        }}>
                            <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '28px', height: '28px', color: isBlocked() ? '#f87171' : 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <h2 style={{ color: 'white', fontSize: '20px', fontWeight: '800', margin: '0 0 4px 0' }}>
                            {isBlocked() ? 'Access Blocked' : 'Download File'}
                        </h2>
                        <p style={{ color: '#475569', fontSize: '13px', margin: 0 }}>
                            {isBlocked() ? 'This file is no longer available' : 'Enter the password to access this file'}
                        </p>
                    </div>

                    {/* File Info */}
                    {fileInfo && (
                        <div style={{
                            background: 'rgba(255,255,255,0.04)',
                            border: '1px solid rgba(255,255,255,0.08)',
                            borderRadius: '14px', padding: '16px', marginBottom: '20px'
                        }}>
                            <p style={{ color: 'white', fontWeight: '700', fontSize: '14px', margin: '0 0 8px 0' }}>
                                📄 {fileInfo.originalName}
                            </p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <p style={{ color: '#475569', fontSize: '12px', margin: 0 }}>
                                    Shared by <span style={{ color: '#94a3b8' }}>{fileInfo.ownerName || 'Unknown'}</span>
                                </p>
                                <p style={{ color: '#475569', fontSize: '12px', margin: 0 }}>
                                    {new Date(fileInfo.sharedOn).toLocaleDateString()}
                                </p>
                                {expiry && !expiry.expired && (
                                    <p style={{ color: expiry.color, fontSize: '12px', fontWeight: '600', margin: 0 }}>
                                        ⏱ {expiry.text}
                                    </p>
                                )}
                                {expiry?.expired && (
                                    <p style={{ color: '#ef4444', fontSize: '12px', fontWeight: '600', margin: 0 }}>
                                        ❌ This file has expired
                                    </p>
                                )}
                                {isLimitReached() && (
                                    <p style={{ color: '#ef4444', fontSize: '12px', fontWeight: '600', margin: 0 }}>
                                        ✓ Already downloaded — no further access
                                    </p>
                                )}
                                {fileInfo.isOneTimeDownload && !isLimitReached() && (
                                    <p style={{ color: '#f97316', fontSize: '12px', fontWeight: '600', margin: 0 }}>
                                        ⚠ One-time download only
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Not logged in warning */}
                    {!user && (
                        <div style={{
                            background: 'rgba(234,179,8,0.08)',
                            border: '1px solid rgba(234,179,8,0.25)',
                            borderRadius: '12px', padding: '14px',
                            marginBottom: '16px', textAlign: 'center'
                        }}>
                            <p style={{ color: '#fbbf24', fontSize: '13px', margin: '0 0 8px 0' }}>
                                You need to login to download this file
                            </p>
                            <button
                                onClick={() => navigate('/login')}
                                style={{
                                    background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                                    border: 'none', borderRadius: '8px',
                                    padding: '8px 20px', color: 'white',
                                    fontSize: '13px', fontWeight: '700', cursor: 'pointer'
                                }}
                            >
                                Login here
                            </button>
                        </div>
                    )}

                    {/* Success */}
                    {success && (
                        <div style={{
                            background: 'rgba(34,197,94,0.1)',
                            border: '1px solid rgba(34,197,94,0.3)',
                            color: '#4ade80', padding: '14px 16px',
                            borderRadius: '12px', marginBottom: '16px',
                            fontSize: '14px', textAlign: 'center'
                        }}>
                            ✓ File downloaded successfully!
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div style={{
                            background: 'rgba(239,68,68,0.1)',
                            border: '1px solid rgba(239,68,68,0.3)',
                            color: '#f87171', padding: '12px 16px',
                            borderRadius: '12px', marginBottom: '16px', fontSize: '13px'
                        }}>
                            ⚠ {error}
                        </div>
                    )}

                    {/* Form or Blocked */}
                    {!isBlocked() ? (
                        <form onSubmit={handleDownload}>
                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ color: '#94a3b8', fontSize: '12px', fontWeight: '600', display: 'block', marginBottom: '8px', letterSpacing: '0.5px' }}>
                                    FILE PASSWORD
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        required
                                        placeholder="Enter file password"
                                        style={{
                                            width: '100%', boxSizing: 'border-box',
                                            background: 'rgba(255,255,255,0.07)',
                                            border: '1px solid rgba(255,255,255,0.15)',
                                            borderRadius: '12px', padding: '13px 46px 13px 16px',
                                            color: 'white', fontSize: '15px', outline: 'none'
                                        }}
                                        onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.6)'}
                                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                                    />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex' }}>
                                        {showPassword ? (
                                            <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '20px', height: '20px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 4.411m0 0L21 21" />
                                            </svg>
                                        ) : (
                                            <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '20px', height: '20px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading || !user}
                                style={{
                                    width: '100%',
                                    background: loading || !user ? 'rgba(99,102,241,0.3)' : 'linear-gradient(135deg, #3b82f6, #6366f1)',
                                    border: 'none', borderRadius: '14px', padding: '15px',
                                    color: 'white', fontSize: '15px', fontWeight: '700',
                                    cursor: loading || !user ? 'not-allowed' : 'pointer',
                                    boxShadow: loading || !user ? 'none' : '0 4px 20px rgba(59,130,246,0.4)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                                }}
                            >
                                {loading ? (
                                    <>
                                        <svg style={{ width: '18px', height: '18px', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                        </svg>
                                        Downloading...
                                    </>
                                ) : '🔐 Download File'}
                            </button>
                        </form>
                    ) : (
                        <div style={{
                            background: 'rgba(239,68,68,0.06)',
                            border: '1px solid rgba(239,68,68,0.15)',
                            borderRadius: '14px', padding: '20px',
                            textAlign: 'center', color: '#64748b', fontSize: '14px'
                        }}>
                            🚫 This file is no longer accessible
                        </div>
                    )}
                </div>

                <p style={{ textAlign: 'center', color: '#1e3a5f', fontSize: '12px', marginTop: '20px' }}>
                    🔒 Protected by AES-256 encryption
                </p>
            </div>

            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
    )
}

export default AccessFile