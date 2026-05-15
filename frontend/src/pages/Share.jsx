import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from '../api/axios'

const Share = () => {
    const { fileId } = useParams()
    const navigate = useNavigate()
    const [form, setForm] = useState({
        receiverEmail: '',
        password: '',
        expiryHours: 24,
        isOneTimeDownload: false
    })
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState('')
    const [error, setError] = useState('')
    const [showPassword, setShowPassword] = useState(false)

    // ✅ AI Password Strength State
    const [strengthResult, setStrengthResult] = useState(null)
    const [strengthLoading, setStrengthLoading] = useState(false)
    const debounceTimer = useRef(null)

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
        setForm({ ...form, [e.target.name]: value })
    }

    // ✅ AI password strength — triggers 600ms after user stops typing
    useEffect(() => {
        if (!form.password || form.password.length < 4) {
            setStrengthResult(null)
            return
        }

        clearTimeout(debounceTimer.current)
        debounceTimer.current = setTimeout(async () => {
            setStrengthLoading(true)
            try {
                const res = await axios.post('/ai/passwordstrength', { password: form.password })
                setStrengthResult(res.data)
            } catch (err) {
                console.log('Strength check error:', err)
                setStrengthResult(null)
            } finally {
                setStrengthLoading(false)
            }
        }, 600)

        return () => clearTimeout(debounceTimer.current)
    }, [form.password])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        setSuccess('')
        try {
            await axios.post('/files/share', {
                fileId,
                receiverEmail: form.receiverEmail,
                password: form.password,
                expiryHours: parseInt(form.expiryHours),
                isOneTimeDownload: form.isOneTimeDownload
            })
            setSuccess('File shared successfully! Redirecting to dashboard...')
            setTimeout(() => navigate('/dashboard'), 2000)
        } catch (err) {
            setError(err.response?.data?.message || 'Share failed')
        } finally {
            setLoading(false)
        }
    }

    const getStrengthSegments = () => {
        if (!strengthResult) return 0
        if (strengthResult.strength === 'WEAK') return 1
        if (strengthResult.strength === 'MEDIUM') return 2
        return 3
    }

    const inputStyle = {
        width: '100%',
        boxSizing: 'border-box',
        background: 'rgba(255,255,255,0.07)',
        border: '1px solid rgba(255,255,255,0.15)',
        borderRadius: '12px',
        padding: '13px 16px',
        color: 'white',
        fontSize: '15px',
        outline: 'none',
        transition: 'border 0.2s'
    }

    const labelStyle = {
        color: '#94a3b8',
        fontSize: '12px',
        fontWeight: '600',
        display: 'block',
        marginBottom: '8px',
        letterSpacing: '0.5px'
    }

    const expiryOptions = [
        { value: 1, label: '⏱ 1 Hour' },
        { value: 24, label: '🕐 24 Hours' },
        { value: 168, label: '📅 7 Days' },
        { value: 0, label: '♾ No Expiry' },
    ]

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)',
            position: 'relative'
        }}>
            {/* Background blobs */}
            <div style={{ position: 'fixed', top: '10%', left: '10%', width: '300px', height: '300px', background: 'rgba(59,130,246,0.07)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />
            <div style={{ position: 'fixed', bottom: '10%', right: '10%', width: '350px', height: '350px', background: 'rgba(99,102,241,0.07)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

            {/* Navbar */}
            <div style={{
                background: 'rgba(255,255,255,0.04)',
                backdropFilter: 'blur(20px)',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
                padding: '14px 28px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                position: 'sticky', top: 0, zIndex: 100
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                        width: '36px', height: '36px',
                        background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                        borderRadius: '10px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 0 16px rgba(59,130,246,0.4)'
                    }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <span style={{ color: 'white', fontWeight: '800', fontSize: '18px' }}>Encrova</span>
                </div>
                <button
                    onClick={() => navigate('/dashboard')}
                    style={{
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.15)',
                        borderRadius: '10px',
                        padding: '8px 18px',
                        color: '#94a3b8', fontSize: '14px', fontWeight: '600',
                        cursor: 'pointer'
                    }}
                >
                    ← Dashboard
                </button>
            </div>

            {/* Content */}
            <div style={{ maxWidth: '500px', margin: '0 auto', padding: '48px 20px', position: 'relative', zIndex: 10 }}>

                {/* Title */}
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{
                        width: '64px', height: '64px',
                        background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                        borderRadius: '18px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 16px',
                        boxShadow: '0 0 30px rgba(59,130,246,0.35)'
                    }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '28px', height: '28px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                    </div>
                    <h1 style={{ color: 'white', fontSize: '26px', fontWeight: '800', margin: '0 0 8px 0' }}>Share File</h1>
                    <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>Set access controls for the receiver</p>
                </div>

                {/* Card */}
                <div style={{
                    background: 'rgba(255,255,255,0.05)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '24px',
                    padding: '32px',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.4)'
                }}>
                    {/* Success */}
                    {success && (
                        <div style={{
                            background: 'rgba(34,197,94,0.1)',
                            border: '1px solid rgba(34,197,94,0.3)',
                            color: '#4ade80', padding: '14px 16px',
                            borderRadius: '12px', marginBottom: '20px',
                            fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px'
                        }}>
                            <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px', flexShrink: 0 }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            {success}
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div style={{
                            background: 'rgba(239,68,68,0.1)',
                            border: '1px solid rgba(239,68,68,0.3)',
                            color: '#f87171', padding: '14px 16px',
                            borderRadius: '12px', marginBottom: '20px', fontSize: '14px'
                        }}>
                            ⚠ {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        {/* Receiver Email */}
                        <div style={{ marginBottom: '20px' }}>
                            <label style={labelStyle}>RECEIVER EMAIL</label>
                            <input
                                type="email"
                                name="receiverEmail"
                                value={form.receiverEmail}
                                onChange={handleChange}
                                required
                                placeholder="Enter receiver's email"
                                style={inputStyle}
                                onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.6)'}
                                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                            />
                        </div>

                        {/* Password */}
                        <div style={{ marginBottom: strengthResult || strengthLoading ? '12px' : '20px' }}>
                            <label style={labelStyle}>SHARE PASSWORD</label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    required
                                    placeholder="Set a password for this file"
                                    style={{
                                        ...inputStyle,
                                        paddingRight: '48px',
                                        border: `1px solid ${strengthResult ? strengthResult.color + '80' : 'rgba(255,255,255,0.15)'}`,
                                        transition: 'border-color 0.3s'
                                    }}
                                    onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.6)'}
                                    onBlur={e => e.target.style.borderColor = strengthResult ? strengthResult.color + '80' : 'rgba(255,255,255,0.15)'}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        position: 'absolute', right: '14px', top: '50%',
                                        transform: 'translateY(-50%)',
                                        background: 'none', border: 'none',
                                        color: '#64748b', cursor: 'pointer', padding: 0, display: 'flex'
                                    }}
                                >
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

                        {/* ✅ AI Password Strength Indicator */}
                        {(strengthLoading || strengthResult) && (
                            <div style={{
                                marginBottom: '20px',
                                padding: '14px 16px',
                                background: 'rgba(255,255,255,0.04)',
                                borderRadius: '12px',
                                border: '1px solid rgba(255,255,255,0.08)'
                            }}>
                                {strengthLoading ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '13px' }}>
                                        <svg className="animate-spin" style={{ width: '14px', height: '14px' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                                        </svg>
                                        AI is analysing your password...
                                    </div>
                                ) : strengthResult && (
                                    <>
                                        {/* Header row */}
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                                            <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', letterSpacing: '0.5px' }}>
                                                🤖 AI STRENGTH
                                            </span>
                                            <span style={{
                                                fontSize: '13px', fontWeight: '800',
                                                color: strengthResult.color,
                                                letterSpacing: '1px'
                                            }}>
                                                {strengthResult.strength}
                                            </span>
                                        </div>

                                        {/* 3-segment bar */}
                                        <div style={{ display: 'flex', gap: '4px', marginBottom: '10px' }}>
                                            {[1, 2, 3].map(seg => (
                                                <div key={seg} style={{
                                                    flex: 1, height: '5px',
                                                    borderRadius: '99px',
                                                    background: getStrengthSegments() >= seg
                                                        ? strengthResult.color
                                                        : 'rgba(255,255,255,0.1)',
                                                    transition: 'background 0.4s ease'
                                                }} />
                                            ))}
                                        </div>

                                        {/* Score dots */}
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: strengthResult.tip ? '8px' : '0' }}>
                                            <span style={{ fontSize: '12px', color: '#a9b5c7' }}>
                                                Score: {strengthResult.score}/10
                                            </span>
                                            <div style={{ display: 'flex', gap: '3px' }}>
                                                {[...Array(10)].map((_, i) => (
                                                    <div key={i} style={{
                                                        width: '14px', height: '4px',
                                                        borderRadius: '2px',
                                                        background: i < strengthResult.score
                                                            ? strengthResult.color
                                                            : 'rgba(255,255,255,0.08)',
                                                        transition: 'background 0.3s'
                                                    }} />
                                                ))}
                                            </div>
                                        </div>

                                        {/* AI Tip */}
                                        {strengthResult.tip && (
                                            <div style={{
                                                marginTop: '8px',
                                                padding: '8px 12px',
                                                background: `${strengthResult.color}15`,
                                                borderRadius: '8px',
                                                borderLeft: `3px solid ${strengthResult.color}`,
                                                fontSize: '12px',
                                                color: '#94a3b8'
                                            }}>
                                                💡 {strengthResult.tip}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        )}

                        {/* Expiry */}
                        <div style={{ marginBottom: '20px' }}>
                            <label style={labelStyle}>EXPIRY TIME</label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                {expiryOptions.map(opt => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setForm({ ...form, expiryHours: opt.value })}
                                        style={{
                                            padding: '11px',
                                            borderRadius: '12px',
                                            border: form.expiryHours === opt.value
                                                ? '1px solid rgba(99,102,241,0.6)'
                                                : '1px solid rgba(255,255,255,0.1)',
                                            background: form.expiryHours === opt.value
                                                ? 'rgba(99,102,241,0.15)'
                                                : 'rgba(255,255,255,0.04)',
                                            color: form.expiryHours === opt.value ? '#a5b4fc' : '#64748b',
                                            fontSize: '13px',
                                            fontWeight: '600',
                                            cursor: 'pointer',
                                            transition: 'all 0.15s'
                                        }}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* One-time download toggle */}
                        <div style={{ marginBottom: '28px' }}>
                            <label style={{
                                display: 'flex', alignItems: 'center', gap: '14px',
                                padding: '16px',
                                background: form.isOneTimeDownload ? 'rgba(249,115,22,0.08)' : 'rgba(255,255,255,0.04)',
                                border: form.isOneTimeDownload ? '1px solid rgba(249,115,22,0.3)' : '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '14px',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}>
                                <div
                                    onClick={() => setForm({ ...form, isOneTimeDownload: !form.isOneTimeDownload })}
                                    style={{
                                        width: '44px', height: '24px', flexShrink: 0,
                                        background: form.isOneTimeDownload ? '#f97316' : 'rgba(255,255,255,0.1)',
                                        borderRadius: '12px',
                                        position: 'relative',
                                        transition: 'background 0.2s',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <div style={{
                                        position: 'absolute',
                                        top: '3px',
                                        left: form.isOneTimeDownload ? '23px' : '3px',
                                        width: '18px', height: '18px',
                                        background: 'white',
                                        borderRadius: '50%',
                                        transition: 'left 0.2s',
                                        boxShadow: '0 1px 4px rgba(0,0,0,0.3)'
                                    }} />
                                </div>
                                <div onClick={() => setForm({ ...form, isOneTimeDownload: !form.isOneTimeDownload })}>
                                    <p style={{ color: '#e2e8f0', fontSize: '14px', fontWeight: '600', margin: '0 0 2px 0' }}>
                                        One-time download only
                                    </p>
                                    <p style={{ color: '#475569', fontSize: '12px', margin: 0 }}>
                                        File can only be downloaded once by the receiver
                                    </p>
                                </div>
                            </label>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading || !!success}
                            style={{
                                width: '100%',
                                background: loading || success ? 'rgba(99,102,241,0.3)' : 'linear-gradient(135deg, #3b82f6, #6366f1)',
                                border: 'none', borderRadius: '14px',
                                padding: '15px',
                                color: 'white', fontSize: '15px', fontWeight: '700',
                                cursor: loading || success ? 'not-allowed' : 'pointer',
                                boxShadow: loading || success ? 'none' : '0 4px 20px rgba(59,130,246,0.4)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                                transition: 'all 0.2s'
                            }}
                        >
                            {loading ? (
                                <>
                                    <svg style={{ width: '18px', height: '18px', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                    </svg>
                                    Sharing...
                                </>
                            ) : (
                                <>
                                    <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                    </svg>
                                    Share File
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>

            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
    )
}

export default Share