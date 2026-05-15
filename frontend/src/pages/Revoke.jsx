import { useState, useEffect } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import axios from '../api/axios'

const Revoke = () => {
    const { fileId } = useParams() // could be fileId or groupId depending on type
    const [searchParams] = useSearchParams()
    const type = searchParams.get('type') // 'file' | 'group' | 'filefromgroup'
    const fileIdFromGroup = searchParams.get('fileId')
    const fileNameFromGroup = searchParams.get('fileName')
    const navigate = useNavigate()

    const [file, setFile] = useState(null)
    const [selectedEmail, setSelectedEmail] = useState('')
    const [step, setStep] = useState(1)
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        if (type === 'file') fetchFile()
        // For group and filefromgroup, no need to fetch — we have all info from URL
    }, [])

    const fetchFile = async () => {
        try {
            const res = await axios.get('/files/myfiles')
            const found = res.data.files.find(f => f._id === fileId)
            setFile(found)
        } catch (err) { console.log(err) }
    }

    const handleConfirmRevoke = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            if (type === 'file') {
                // Revoke individual file
                await axios.post(`/files/revoke/${fileId}`, { email: selectedEmail, password })
                setSuccess(`Access revoked for ${selectedEmail}`)
            } else if (type === 'group') {
                // Revoke entire group
                await axios.post(`/files/revokegroup/${fileId}`, { password })
                setSuccess('Group access revoked successfully')
            } else if (type === 'filefromgroup') {
                // Revoke single file from group
                await axios.post(`/files/revokefilefromgroup/${fileId}/${fileIdFromGroup}`, { password })
                setSuccess(`${fileNameFromGroup} removed from group`)
            }

            setStep(4)
            setTimeout(() => navigate('/dashboard'), 2500)
        } catch (err) {
            setError(err.response?.data?.message || 'Revoke failed')
        } finally { setLoading(false) }
    }

    const Navbar = () => (
        <div style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '14px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 16px rgba(59,130,246,0.4)' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                </div>
                <span style={{ color: 'white', fontWeight: '800', fontSize: '18px' }}>Encrova</span>
            </div>
            <button onClick={() => navigate('/dashboard')} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', padding: '8px 18px', color: '#94a3b8', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>← Dashboard</button>
        </div>
    )

    const cardStyle = {
        background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px',
        padding: '32px', boxShadow: '0 20px 60px rgba(0,0,0,0.4)'
    }

    const pageWrap = {
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)',
        position: 'relative'
    }

    // ── INDIVIDUAL FILE — Step 1: Select Receiver ──
    const renderFileStep1 = () => (
        <div style={cardStyle}>
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ color: 'white', fontSize: '22px', fontWeight: '800', margin: '0 0 6px 0' }}>🚫 Revoke Access</h1>
                <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>Select who you want to remove access from</p>
            </div>

            {file?.originalName && (
                <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '12px 16px', marginBottom: '20px' }}>
                    <p style={{ color: '#94a3b8', fontSize: '12px', margin: '0 0 2px 0' }}>FILE</p>
                    <p style={{ color: 'white', fontWeight: '700', fontSize: '14px', margin: 0 }}>📄 {file.originalName}</p>
                </div>
            )}

            {file?.sharedWith?.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                    <p style={{ color: '#475569', fontSize: '14px', margin: '0 0 16px 0' }}>This file is not shared with anyone</p>
                    <button onClick={() => navigate('/dashboard')} style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)', border: 'none', borderRadius: '12px', padding: '12px 24px', color: 'white', fontSize: '14px', fontWeight: '700', cursor: 'pointer' }}>Back to Dashboard</button>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {file?.sharedWith.map(email => (
                        <div key={email} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '14px 18px' }}>
                            <div>
                                <p style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '14px', margin: '0 0 2px 0' }}>{email}</p>
                                <p style={{ color: '#475569', fontSize: '12px', margin: 0 }}>Has access to this file</p>
                            </div>
                            <button onClick={() => { setSelectedEmail(email); setStep(2) }} style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '8px 16px', color: '#f87171', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                                Revoke
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )

    // ── STEP 2: Confirm ──
    const renderStep2 = () => {
        let title = ''
        let subtitle = ''
        let detail = ''

        if (type === 'file') {
            title = 'Confirm Revoke'
            subtitle = `Remove access for`
            detail = selectedEmail
        } else if (type === 'group') {
            title = 'Confirm Group Revoke'
            subtitle = 'You are revoking the entire group'
            detail = 'All files in this group will be inaccessible to the receiver'
        } else if (type === 'filefromgroup') {
            title = 'Confirm File Revoke'
            subtitle = 'You are removing this file from the group'
            detail = decodeURIComponent(fileNameFromGroup || '')
        }

        return (
            <div style={cardStyle}>
                <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                    <div style={{ width: '64px', height: '64px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '28px', height: '28px', color: '#f87171' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <h2 style={{ color: 'white', fontSize: '20px', fontWeight: '800', margin: '0 0 8px 0' }}>{title}</h2>
                    <p style={{ color: '#475569', fontSize: '14px', margin: '0 0 6px 0' }}>{subtitle}</p>
                    <p style={{ color: '#f87171', fontWeight: '700', fontSize: '15px', margin: 0 }}>{detail}</p>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={() => navigate('/dashboard')} style={{ flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '12px', padding: '14px', color: '#94a3b8', fontSize: '14px', fontWeight: '700', cursor: 'pointer' }}>
                        No, Cancel
                    </button>
                    <button onClick={() => setStep(3)} style={{ flex: 1, background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', borderRadius: '12px', padding: '14px', color: '#f87171', fontSize: '14px', fontWeight: '700', cursor: 'pointer' }}>
                        Yes, Revoke
                    </button>
                </div>
            </div>
        )
    }

    // ── STEP 3: Password ──
    const renderStep3 = () => (
        <div style={cardStyle}>
            <div style={{ marginBottom: '24px' }}>
                <h2 style={{ color: 'white', fontSize: '20px', fontWeight: '800', margin: '0 0 8px 0' }}>🔑 Confirm With Password</h2>
                <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>
                    {type === 'file' && `Enter the share password to revoke access for `}
                    {type === 'group' && 'Enter the group password to revoke group access'}
                    {type === 'filefromgroup' && `Enter the group password to remove this file`}
                    {type === 'file' && <span style={{ color: '#f87171', fontWeight: '600' }}>{selectedEmail}</span>}
                </p>
            </div>

            {error && (
                <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '12px 16px', borderRadius: '12px', marginBottom: '16px', fontSize: '13px' }}>
                    ⚠ {error}
                </div>
            )}

            <form onSubmit={handleConfirmRevoke}>
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ color: '#94a3b8', fontSize: '12px', fontWeight: '600', display: 'block', marginBottom: '8px', letterSpacing: '0.5px' }}>
                        {type === 'file' ? 'SHARE PASSWORD' : 'GROUP PASSWORD'}
                    </label>
                    <div style={{ position: 'relative' }}>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                            placeholder="Enter the password"
                            style={{ width: '100%', boxSizing: 'border-box', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', padding: '13px 46px 13px 16px', color: 'white', fontSize: '15px', outline: 'none' }}
                            onFocus={e => e.target.style.borderColor = 'rgba(239,68,68,0.5)'}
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

                <div style={{ display: 'flex', gap: '12px' }}>
                    <button type="button" onClick={() => navigate('/dashboard')} style={{ flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '12px', padding: '14px', color: '#94a3b8', fontSize: '14px', fontWeight: '700', cursor: 'pointer' }}>
                        Cancel
                    </button>
                    <button type="submit" disabled={loading} style={{ flex: 1, background: loading ? 'rgba(239,68,68,0.3)' : 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', borderRadius: '12px', padding: '14px', color: '#f87171', fontSize: '14px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer' }}>
                        {loading ? 'Revoking...' : 'Confirm Revoke'}
                    </button>
                </div>
            </form>
        </div>
    )

    // ── STEP 4: Success ──
    const renderStep4 = () => (
        <div style={{ ...cardStyle, textAlign: 'center' }}>
            <div style={{ width: '64px', height: '64px', background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '28px', height: '28px', color: '#4ade80' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
            </div>
            <h2 style={{ color: 'white', fontSize: '20px', fontWeight: '800', margin: '0 0 8px 0' }}>
                {type === 'group' ? 'Group Revoked' : 'Access Revoked'}
            </h2>
            <p style={{ color: '#4ade80', fontWeight: '600', fontSize: '14px', margin: '0 0 6px 0' }}>{success}</p>
            <p style={{ color: '#475569', fontSize: '13px', margin: 0 }}>Redirecting to dashboard...</p>
        </div>
    )

    return (
        <div style={pageWrap}>
            <div style={{ position: 'fixed', top: '10%', left: '10%', width: '300px', height: '300px', background: 'rgba(239,68,68,0.05)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />
            <div style={{ position: 'fixed', bottom: '10%', right: '10%', width: '300px', height: '300px', background: 'rgba(99,102,241,0.06)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

            <Navbar />

            <div style={{ maxWidth: '480px', margin: '0 auto', padding: '48px 20px', position: 'relative', zIndex: 10 }}>
                {step === 1 && type === 'file' && renderFileStep1()}
                {step === 1 && (type === 'group' || type === 'filefromgroup') && renderStep2()}
                {step === 2 && type === 'file' && renderStep2()}
                {step === 3 && renderStep3()}
                {step === 4 && renderStep4()}
            </div>
        </div>
    )
}

export default Revoke