import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'

const ProfileSettings = () => {
    const { user, login, logout } = useAuth()
    const navigate = useNavigate()

    // Edit Name
    const [name, setName] = useState(user?.name || '')
    const [nameLoading, setNameLoading] = useState(false)
    const [nameMsg, setNameMsg] = useState({ text: '', success: false })

    // Change Password
    const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
    const [pwLoading, setPwLoading] = useState(false)
    const [pwMsg, setPwMsg] = useState({ text: '', success: false })
    const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false })

    // AI Strength
    const [strength, setStrength] = useState(null)
    const [strengthLoading, setStrengthLoading] = useState(false)
    const debounce = useRef(null)

    // Active tab
    const [tab, setTab] = useState('name')

    useEffect(() => {
        if (!pwForm.newPassword || pwForm.newPassword.length < 4) { setStrength(null); return }
        clearTimeout(debounce.current)
        debounce.current = setTimeout(async () => {
            setStrengthLoading(true)
            try {
                const res = await axios.post('/ai/passwordstrength', { password: pwForm.newPassword })
                setStrength(res.data)
            } catch { setStrength(null) }
            finally { setStrengthLoading(false) }
        }, 600)
        return () => clearTimeout(debounce.current)
    }, [pwForm.newPassword])

    const handleSaveName = async (e) => {
        e.preventDefault()
        if (!name.trim()) return
        setNameLoading(true)
        setNameMsg({ text: '', success: false })
        try {
            await axios.put('/auth/updatename', { name })
            login({ ...user, name }, localStorage.getItem('token'))
            setNameMsg({ text: 'Name updated successfully!', success: true })
        } catch (err) {
            setNameMsg({ text: err.response?.data?.message || 'Failed to update name', success: false })
        } finally { setNameLoading(false) }
    }

    const handleChangePassword = async (e) => {
        e.preventDefault()
        if (pwForm.newPassword !== pwForm.confirmPassword) {
            setPwMsg({ text: 'New passwords do not match', success: false }); return
        }
        setPwLoading(true)
        setPwMsg({ text: '', success: false })
        try {
            await axios.put('/auth/updatepassword', pwForm)
            setPwMsg({ text: 'Password changed successfully!', success: true })
            setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
            setStrength(null)
        } catch (err) {
            setPwMsg({ text: err.response?.data?.message || 'Failed to change password', success: false })
        } finally { setPwLoading(false) }
    }

    const getSegments = () => {
        if (!strength) return 0
        if (strength.strength === 'WEAK') return 1
        if (strength.strength === 'MEDIUM') return 2
        return 3
    }

    const inputStyle = {
        width: '100%', boxSizing: 'border-box',
        background: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: '12px', padding: '13px 16px',
        color: 'white', fontSize: '14px', outline: 'none',
        transition: 'border-color 0.2s'
    }

    const labelStyle = {
        color: '#475569', fontSize: '11px', fontWeight: '700',
        letterSpacing: '0.8px', display: 'block',
        marginBottom: '8px', textTransform: 'uppercase'
    }

    const eyeBtn = (key) => (
        <button type="button" onClick={() => setShowPw(p => ({ ...p, [key]: !p[key] }))}
            style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#475569', cursor: 'pointer', display: 'flex', padding: 0 }}>
            {showPw[key] ? (
                <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 4.411m0 0L21 21" /></svg>
            ) : (
                <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
            )}
        </button>
    )

    const tabs = [
        { key: 'name', label: '👤 Edit Name', icon: '👤' },
        { key: 'password', label: '🔑 Change Password', icon: '🔑' },
        { key: 'danger', label: '⚠️ Danger Zone', icon: '⚠️' },
    ]

    return (
        <div style={{ minHeight: '100vh', background: '#0f172a', fontFamily: "'Segoe UI', sans-serif" }}>

            {/* Navbar */}
            <div style={{ background: 'rgba(15,23,42,0.97)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '13px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
                    <div style={{ width: '34px', height: '34px', background: 'linear-gradient(135deg,#3b82f6,#6366f1)', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '17px', height: '17px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <span style={{ color: 'white', fontWeight: '800', fontSize: '17px' }}>Encrova</span>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => navigate('/profile')} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '9px', padding: '8px 16px', color: '#94a3b8', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>← Profile</button>
                    <button onClick={() => navigate('/dashboard')} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '9px', padding: '8px 16px', color: '#94a3b8', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>Dashboard</button>
                </div>
            </div>

            <div style={{ maxWidth: '820px', margin: '0 auto', padding: '40px 24px 60px' }}>

                {/* Page Header */}
                <div style={{ marginBottom: '32px' }}>
                    <h1 style={{ color: 'white', fontSize: '26px', fontWeight: '800', margin: '0 0 6px 0' }}>⚙️ Profile Settings</h1>
                    <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>Manage your account details and security preferences</p>
                </div>

                {/* Layout */}
                <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '24px', alignItems: 'start' }}>

                    {/* Sidebar Tabs */}
                    <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '12px', position: 'sticky', top: '80px' }}>
                        {/* User mini card */}
                        <div style={{ padding: '16px 12px', borderBottom: '1px solid rgba(255,255,255,0.06)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '42px', height: '42px', background: 'linear-gradient(135deg,#3b82f6,#6366f1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: '800', color: 'white', flexShrink: 0 }}>
                                {user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <div style={{ overflow: 'hidden' }}>
                                <p style={{ color: 'white', fontSize: '13px', fontWeight: '700', margin: '0 0 2px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</p>
                                <p style={{ color: '#475569', fontSize: '11px', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</p>
                            </div>
                        </div>

                        {tabs.map(t => (
                            <button key={t.key} onClick={() => setTab(t.key)}
                                style={{
                                    width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                                    padding: '12px 14px', borderRadius: '10px', cursor: 'pointer',
                                    background: tab === t.key ? 'rgba(59,130,246,0.12)' : 'transparent',
                                    border: tab === t.key ? '1px solid rgba(59,130,246,0.25)' : '1px solid transparent',
                                    color: tab === t.key ? '#60a5fa' : '#475569',
                                    fontSize: '13px', fontWeight: '600', textAlign: 'left',
                                    marginBottom: '4px', transition: 'all 0.15s'
                                }}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '32px' }}>

                        {/* ── EDIT NAME TAB ── */}
                        {tab === 'name' && (
                            <div>
                                <h2 style={{ color: 'white', fontSize: '18px', fontWeight: '700', margin: '0 0 6px 0' }}>👤 Edit Display Name</h2>
                                <p style={{ color: '#475569', fontSize: '13px', margin: '0 0 28px 0' }}>This is the name shown across the platform</p>

                                {nameMsg.text && (
                                    <div style={{ background: nameMsg.success ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', border: `1px solid ${nameMsg.success ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`, borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', color: nameMsg.success ? '#4ade80' : '#f87171', fontSize: '13px' }}>
                                        {nameMsg.success ? '✅' : '⚠️'} {nameMsg.text}
                                    </div>
                                )}

                                <form onSubmit={handleSaveName}>
                                    <div style={{ marginBottom: '20px' }}>
                                        <label style={labelStyle}>Current Name</label>
                                        <div style={{ padding: '13px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', color: '#475569', fontSize: '14px' }}>
                                            {user?.name}
                                        </div>
                                    </div>
                                    <div style={{ marginBottom: '28px' }}>
                                        <label style={labelStyle}>New Name</label>
                                        <input
                                            type="text" value={name} onChange={e => setName(e.target.value)}
                                            required placeholder="Enter your new name"
                                            style={inputStyle}
                                            onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.5)'}
                                            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.12)'}
                                        />
                                    </div>
                                    <button type="submit" disabled={nameLoading} style={{ background: nameLoading ? 'rgba(59,130,246,0.3)' : 'linear-gradient(135deg,#3b82f6,#6366f1)', border: 'none', borderRadius: '12px', padding: '13px 32px', color: 'white', fontSize: '14px', fontWeight: '700', cursor: nameLoading ? 'not-allowed' : 'pointer', boxShadow: nameLoading ? 'none' : '0 4px 16px rgba(59,130,246,0.3)' }}>
                                        {nameLoading ? 'Saving...' : '✅ Save Name'}
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* ── CHANGE PASSWORD TAB ── */}
                        {tab === 'password' && (
                            <div>
                                <h2 style={{ color: 'white', fontSize: '18px', fontWeight: '700', margin: '0 0 6px 0' }}>🔑 Change Password</h2>
                                <p style={{ color: '#475569', fontSize: '13px', margin: '0 0 28px 0' }}>Use a strong password to keep your account secure. AI will analyse your new password in real time.</p>

                                {pwMsg.text && (
                                    <div style={{ background: pwMsg.success ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', border: `1px solid ${pwMsg.success ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`, borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', color: pwMsg.success ? '#4ade80' : '#f87171', fontSize: '13px' }}>
                                        {pwMsg.success ? '✅' : '⚠️'} {pwMsg.text}
                                    </div>
                                )}

                                <form onSubmit={handleChangePassword}>
                                    {/* Current Password */}
                                    <div style={{ marginBottom: '20px' }}>
                                        <label style={labelStyle}>Current Password</label>
                                        <div style={{ position: 'relative' }}>
                                            <input type={showPw.current ? 'text' : 'password'} value={pwForm.currentPassword} onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })} required placeholder="Enter your current password" style={{ ...inputStyle, paddingRight: '46px' }} onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.5)'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.12)'} />
                                            {eyeBtn('current')}
                                        </div>
                                    </div>

                                    {/* New Password */}
                                    <div style={{ marginBottom: strength || strengthLoading ? '10px' : '20px' }}>
                                        <label style={labelStyle}>New Password</label>
                                        <div style={{ position: 'relative' }}>
                                            <input type={showPw.new ? 'text' : 'password'} value={pwForm.newPassword} onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })} required placeholder="Enter your new password" style={{ ...inputStyle, paddingRight: '46px', border: `1px solid ${strength ? strength.color + '70' : 'rgba(255,255,255,0.12)'}` }} onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.5)'} onBlur={e => e.target.style.borderColor = strength ? strength.color + '70' : 'rgba(255,255,255,0.12)'} />
                                            {eyeBtn('new')}
                                        </div>
                                    </div>

                                    {/* AI Strength */}
                                    {(strengthLoading || strength) && (
                                        <div style={{ marginBottom: '20px', padding: '14px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.07)' }}>
                                            {strengthLoading ? (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', fontSize: '12px' }}>
                                                    <svg style={{ width: '13px', height: '13px', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                        <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                                    </svg>
                                                    AI is analysing your password...
                                                </div>
                                            ) : strength && (
                                                <>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                                        <span style={{ fontSize: '11px', color: '#475569', fontWeight: '700', letterSpacing: '0.5px' }}>🤖 AI STRENGTH</span>
                                                        <span style={{ fontSize: '12px', fontWeight: '800', color: strength.color, letterSpacing: '1px' }}>{strength.strength}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', gap: '4px', marginBottom: '10px' }}>
                                                        {[1, 2, 3].map(s => <div key={s} style={{ flex: 1, height: '5px', borderRadius: '99px', background: getSegments() >= s ? strength.color : 'rgba(255,255,255,0.08)', transition: 'background 0.4s' }} />)}
                                                    </div>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: strength.tip ? '8px' : 0 }}>
                                                        <span style={{ fontSize: '11px', color: '#334155' }}>Score: {strength.score}/10</span>
                                                        <div style={{ display: 'flex', gap: '2px' }}>
                                                            {[...Array(10)].map((_, i) => <div key={i} style={{ width: '13px', height: '4px', borderRadius: '2px', background: i < strength.score ? strength.color : 'rgba(255,255,255,0.07)' }} />)}
                                                        </div>
                                                    </div>
                                                    {strength.tip && <div style={{ marginTop: '8px', padding: '8px 12px', background: strength.color + '12', borderRadius: '8px', borderLeft: '3px solid ' + strength.color, fontSize: '11px', color: '#94a3b8' }}>💡 {strength.tip}</div>}
                                                </>
                                            )}
                                        </div>
                                    )}

                                    {/* Confirm Password */}
                                    <div style={{ marginBottom: '28px' }}>
                                        <label style={labelStyle}>Confirm New Password</label>
                                        <div style={{ position: 'relative' }}>
                                            <input type={showPw.confirm ? 'text' : 'password'} value={pwForm.confirmPassword} onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })} required placeholder="Confirm your new password" style={{ ...inputStyle, paddingRight: '46px' }} onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.5)'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.12)'} />
                                            {eyeBtn('confirm')}
                                        </div>
                                    </div>

                                    <button type="submit" disabled={pwLoading} style={{ background: pwLoading ? 'rgba(59,130,246,0.3)' : 'linear-gradient(135deg,#3b82f6,#6366f1)', border: 'none', borderRadius: '12px', padding: '13px 32px', color: 'white', fontSize: '14px', fontWeight: '700', cursor: pwLoading ? 'not-allowed' : 'pointer', boxShadow: pwLoading ? 'none' : '0 4px 16px rgba(59,130,246,0.3)' }}>
                                        {pwLoading ? 'Changing...' : '🔑 Change Password'}
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* ── DANGER ZONE TAB ── */}
                        {tab === 'danger' && (
                            <div>
                                <h2 style={{ color: '#f87171', fontSize: '18px', fontWeight: '700', margin: '0 0 6px 0' }}>⚠️ Danger Zone</h2>
                                <p style={{ color: '#475569', fontSize: '13px', margin: '0 0 28px 0' }}>Actions here are irreversible. Please proceed carefully.</p>

                                <div style={{ border: '1px solid rgba(239,68,68,0.2)', borderRadius: '14px', padding: '24px', marginBottom: '16px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <p style={{ color: 'white', fontSize: '14px', fontWeight: '700', margin: '0 0 4px 0' }}>Logout from Encrova</p>
                                            <p style={{ color: '#475569', fontSize: '12px', margin: 0 }}>You will be redirected to the login page</p>
                                        </div>
                                        <button onClick={() => { logout(); navigate('/login') }} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '10px 20px', color: '#f87171', fontSize: '13px', fontWeight: '700', cursor: 'pointer', flexShrink: 0 }}>
                                            Logout
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
    )
}

export default ProfileSettings