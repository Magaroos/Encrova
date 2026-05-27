import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'

const DELETE_REASONS = [
    "I don't use Encrova anymore",
    "I found a better file sharing platform",
    "I have privacy concerns",
    "The platform is too complicated to use",
    "I created a duplicate account",
    "I don't trust cloud storage",
    "I only needed it for a one-time use",
    "I'm not satisfied with the features",
    "I'm concerned about my data security",
    "Others"
]

const ProfileSettings = () => {
    const { user, login, logout } = useAuth()
    const navigate = useNavigate()
    const [tab, setTab] = useState('name')

    // Edit Name
    const [name, setName] = useState(user?.name || '')
    const [nameLoading, setNameLoading] = useState(false)
    const [nameMsg, setNameMsg] = useState({ text: '', success: false })

    // Change Password
    const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
    const [pwLoading, setPwLoading] = useState(false)
    const [pwMsg, setPwMsg] = useState({ text: '', success: false })
    const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false })
    const [strength, setStrength] = useState(null)
    const [strengthLoading, setStrengthLoading] = useState(false)
    const debounce = useRef(null)

    // Delete Account Flow
    const [deleteStep, setDeleteStep] = useState(1) // 1=confirm, 2=reason, 3=review, 4=password
    const [selectedReason, setSelectedReason] = useState('')
    const [deletePassword, setDeletePassword] = useState('')
    const [deleteLoading, setDeleteLoading] = useState(false)
    const [deleteError, setDeleteError] = useState('')
    const [eligibility, setEligibility] = useState(null)
    const [showDeletePw, setShowDeletePw] = useState(false)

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

    // Check eligibility when entering danger zone
    useEffect(() => {
        if (tab === 'danger' && !eligibility) {
            axios.get('/auth/check-delete').then(r => setEligibility(r.data)).catch(() => {})
        }
    }, [tab])

    const handleSaveName = async (e) => {
        e.preventDefault()
        setNameLoading(true); setNameMsg({ text: '', success: false })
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
        setPwLoading(true); setPwMsg({ text: '', success: false })
        try {
            await axios.put('/auth/updatepassword', pwForm)
            setPwMsg({ text: 'Password changed successfully!', success: true })
            setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
            setStrength(null)
        } catch (err) {
            setPwMsg({ text: err.response?.data?.message || 'Failed to change password', success: false })
        } finally { setPwLoading(false) }
    }

    const handleDeleteAccount = async () => {
        if (!deletePassword.trim()) { setDeleteError('Please enter your password'); return }
        setDeleteLoading(true); setDeleteError('')
        try {
            await axios.delete('/auth/deleteaccount', { data: { password: deletePassword, reason: selectedReason } })
            logout()
            // Use window.location.href to force full reload — bypasses ProtectedRoute redirect
            window.location.href = '/'
        } catch (err) {
            setDeleteError(err.response?.data?.message || 'Failed to delete account')
        } finally { setDeleteLoading(false) }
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
        color: 'white', fontSize: '14px', outline: 'none'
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
        { key: 'name', label: '👤 Edit Name' },
        { key: 'password', label: '🔑 Change Password' },
        { key: 'danger', label: '⚠️ Danger Zone' },
    ]

    // ── DELETE ACCOUNT STEPS ──
    const renderDeleteFlow = () => {
        // Blocked — has active shares
        if (eligibility && !eligibility.canDelete) {
            return (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚫</div>
                    <h3 style={{ color: '#f87171', fontSize: '18px', fontWeight: '700', margin: '0 0 12px 0' }}>Cannot Delete Account</h3>
                    <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '14px', padding: '20px', marginBottom: '20px', textAlign: 'left' }}>
                        <p style={{ color: '#fca5a5', fontSize: '14px', margin: '0 0 10px 0', fontWeight: '600' }}>⚠️ You have {eligibility.activeShareCount} active shared file(s)</p>
                        <p style={{ color: '#64748b', fontSize: '13px', margin: 0 }}>Files you have shared through Encrova are still active and have not expired yet. You must wait for all shared files to expire or manually revoke access to all of them before deleting your account.</p>
                    </div>
                    <button onClick={() => navigate('/history')} style={{ background: 'linear-gradient(135deg,#3b82f6,#6366f1)', border: 'none', borderRadius: '12px', padding: '12px 28px', color: 'white', fontSize: '14px', fontWeight: '700', cursor: 'pointer' }}>
                        Go to Share History → Revoke Access
                    </button>
                </div>
            )
        }

        // Step 1 — Initial warning
        if (deleteStep === 1) return (
            <div>
                <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                    <div style={{ fontSize: '52px', marginBottom: '12px' }}>🗑️</div>
                    <h3 style={{ color: '#f87171', fontSize: '20px', fontWeight: '800', margin: '0 0 10px 0' }}>Delete Your Account</h3>
                    <p style={{ color: '#64748b', fontSize: '14px', margin: 0 }}>This action is permanent and cannot be undone. All your files, share history, and data will be deleted forever.</p>
                </div>
                <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '14px', padding: '20px', marginBottom: '28px' }}>
                    {['All your uploaded files will be permanently deleted', 'All share history and audit logs will be erased', 'Your account cannot be recovered after deletion', 'Any pending shared files must be revoked first'].map((w, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: i < 3 ? '12px' : 0 }}>
                            <span style={{ color: '#ef4444', fontSize: '16px', flexShrink: 0 }}>✗</span>
                            <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>{w}</p>
                        </div>
                    ))}
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={() => setTab('name')} style={{ flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '13px', color: '#94a3b8', fontSize: '14px', fontWeight: '700', cursor: 'pointer' }}>
                        Cancel
                    </button>
                    <button onClick={() => setDeleteStep(2)} style={{ flex: 1, background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '12px', padding: '13px', color: '#f87171', fontSize: '14px', fontWeight: '700', cursor: 'pointer' }}>
                        Continue →
                    </button>
                </div>
            </div>
        )

        // Step 2 — Reason
        if (deleteStep === 2) return (
            <div>
                <div style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                        <button onClick={() => setDeleteStep(1)} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: '18px', padding: 0 }}>←</button>
                        <h3 style={{ color: 'white', fontSize: '18px', fontWeight: '700', margin: 0 }}>Why are you leaving?</h3>
                    </div>
                    <p style={{ color: '#64748b', fontSize: '13px', margin: 0, paddingLeft: '30px' }}>Please select a reason. This helps us improve Encrova.</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
                    {DELETE_REASONS.map((reason, i) => (
                        <button key={i} onClick={() => setSelectedReason(reason)}
                            style={{
                                background: selectedReason === reason ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.03)',
                                border: selectedReason === reason ? '1px solid rgba(239,68,68,0.35)' : '1px solid rgba(255,255,255,0.07)',
                                borderRadius: '12px', padding: '14px 18px',
                                color: selectedReason === reason ? '#fca5a5' : '#94a3b8',
                                fontSize: '13px', fontWeight: '500',
                                cursor: 'pointer', textAlign: 'left',
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                transition: 'all 0.15s'
                            }}
                        >
                            <span>{i === 9 ? '💬' : `${i + 1}.`} {reason}</span>
                            {selectedReason === reason && <span style={{ color: '#ef4444', fontSize: '16px' }}>✓</span>}
                        </button>
                    ))}
                </div>
                <button onClick={() => selectedReason && setDeleteStep(3)} disabled={!selectedReason}
                    style={{ width: '100%', background: selectedReason ? 'rgba(239,68,68,0.12)' : 'rgba(255,255,255,0.03)', border: selectedReason ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '13px', color: selectedReason ? '#f87171' : '#334155', fontSize: '14px', fontWeight: '700', cursor: selectedReason ? 'pointer' : 'not-allowed' }}>
                    Continue →
                </button>
            </div>
        )

        // Step 3 — Review account info
        if (deleteStep === 3) return (
            <div>
                <div style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                        <button onClick={() => setDeleteStep(2)} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: '18px', padding: 0 }}>←</button>
                        <h3 style={{ color: 'white', fontSize: '18px', fontWeight: '700', margin: 0 }}>Review Your Account</h3>
                    </div>
                    <p style={{ color: '#64748b', fontSize: '13px', margin: 0, paddingLeft: '30px' }}>This account and all its data will be permanently deleted.</p>
                </div>

                {/* Account Card */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '24px', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        <div style={{ width: '56px', height: '56px', background: 'linear-gradient(135deg,#3b82f6,#6366f1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontWeight: '800', color: 'white', flexShrink: 0 }}>
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <p style={{ color: 'white', fontSize: '16px', fontWeight: '700', margin: '0 0 4px 0' }}>{user?.name}</p>
                            <p style={{ color: '#64748b', fontSize: '13px', margin: 0 }}>{user?.email}</p>
                        </div>
                    </div>
                    {[
                        { label: 'Account Role', value: user?.role },
                        { label: 'Deletion Reason', value: selectedReason },
                    ].map((item, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            <span style={{ color: '#475569', fontSize: '12px' }}>{item.label}</span>
                            <span style={{ color: '#94a3b8', fontSize: '12px', fontWeight: '600' }}>{item.value}</span>
                        </div>
                    ))}
                </div>

                <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '12px', padding: '14px 16px', marginBottom: '20px' }}>
                    <p style={{ color: '#fca5a5', fontSize: '13px', margin: 0, fontWeight: '600' }}>⚠️ Are you sure you want to permanently delete your account?</p>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={() => setDeleteStep(2)} style={{ flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '13px', color: '#94a3b8', fontSize: '14px', fontWeight: '700', cursor: 'pointer' }}>
                        ← Go Back
                    </button>
                    <button onClick={() => setDeleteStep(4)} style={{ flex: 1, background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '12px', padding: '13px', color: '#f87171', fontSize: '14px', fontWeight: '700', cursor: 'pointer' }}>
                        Yes, Delete Account
                    </button>
                </div>
            </div>
        )

        // Step 4 — Enter password
        if (deleteStep === 4) return (
            <div>
                <div style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                        <button onClick={() => setDeleteStep(3)} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: '18px', padding: 0 }}>←</button>
                        <h3 style={{ color: '#f87171', fontSize: '18px', fontWeight: '700', margin: 0 }}>Final Confirmation</h3>
                    </div>
                    <p style={{ color: '#64748b', fontSize: '13px', margin: 0, paddingLeft: '30px' }}>Enter your password to permanently delete your account. This cannot be undone.</p>
                </div>

                {deleteError && (
                    <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', color: '#f87171', fontSize: '13px' }}>
                        ⚠️ {deleteError}
                    </div>
                )}

                <div style={{ marginBottom: '24px' }}>
                    <label style={labelStyle}>Enter Your Password</label>
                    <div style={{ position: 'relative' }}>
                        <input
                            type={showDeletePw ? 'text' : 'password'}
                            value={deletePassword}
                            onChange={e => setDeletePassword(e.target.value)}
                            placeholder="Enter your current password"
                            style={{ ...inputStyle, paddingRight: '46px', border: '1px solid rgba(239,68,68,0.3)' }}
                            onFocus={e => e.target.style.borderColor = 'rgba(239,68,68,0.6)'}
                            onBlur={e => e.target.style.borderColor = 'rgba(239,68,68,0.3)'}
                        />
                        <button type="button" onClick={() => setShowDeletePw(!showDeletePw)} style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#475569', cursor: 'pointer', display: 'flex', padding: 0 }}>
                            {showDeletePw ? (
                                <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 4.411m0 0L21 21" /></svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                            )}
                        </button>
                    </div>
                </div>

                <button onClick={handleDeleteAccount} disabled={deleteLoading || !deletePassword.trim()}
                    style={{ width: '100%', background: deleteLoading || !deletePassword.trim() ? 'rgba(239,68,68,0.1)' : 'linear-gradient(135deg,#dc2626,#b91c1c)', border: '1px solid rgba(239,68,68,0.4)', borderRadius: '12px', padding: '14px', color: '#fca5a5', fontSize: '15px', fontWeight: '800', cursor: deleteLoading || !deletePassword.trim() ? 'not-allowed' : 'pointer', letterSpacing: '0.3px' }}>
                    {deleteLoading ? 'Deleting Account...' : '🗑️ Permanently Delete My Account'}
                </button>
            </div>
        )
    }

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
                <div style={{ marginBottom: '32px' }}>
                    <h1 style={{ color: 'white', fontSize: '26px', fontWeight: '800', margin: '0 0 6px 0' }}>⚙️ Profile Settings</h1>
                    <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>Manage your account details and security preferences</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '24px', alignItems: 'start' }}>

                    {/* Sidebar */}
                    <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '12px', position: 'sticky', top: '80px' }}>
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
                            <button key={t.key} onClick={() => { setTab(t.key); if (t.key === 'danger') { setDeleteStep(1); setDeleteError(''); setDeletePassword('') } }}
                                style={{
                                    width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                                    padding: '12px 14px', borderRadius: '10px', cursor: 'pointer',
                                    background: tab === t.key ? (t.key === 'danger' ? 'rgba(239,68,68,0.1)' : 'rgba(59,130,246,0.12)') : 'transparent',
                                    border: tab === t.key ? (t.key === 'danger' ? '1px solid rgba(239,68,68,0.25)' : '1px solid rgba(59,130,246,0.25)') : '1px solid transparent',
                                    color: tab === t.key ? (t.key === 'danger' ? '#f87171' : '#60a5fa') : '#475569',
                                    fontSize: '13px', fontWeight: '600', textAlign: 'left',
                                    marginBottom: '4px', transition: 'all 0.15s'
                                }}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    {/* Content */}
                    <div style={{ background: 'rgba(255,255,255,0.025)', border: tab === 'danger' ? '1px solid rgba(239,68,68,0.15)' : '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '32px' }}>

                        {/* Edit Name */}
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
                                        <div style={{ padding: '13px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', color: '#475569', fontSize: '14px' }}>{user?.name}</div>
                                    </div>
                                    <div style={{ marginBottom: '28px' }}>
                                        <label style={labelStyle}>New Name</label>
                                        <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="Enter your new name" style={inputStyle} onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.5)'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.12)'} />
                                    </div>
                                    <button type="submit" disabled={nameLoading} style={{ background: nameLoading ? 'rgba(59,130,246,0.3)' : 'linear-gradient(135deg,#3b82f6,#6366f1)', border: 'none', borderRadius: '12px', padding: '13px 32px', color: 'white', fontSize: '14px', fontWeight: '700', cursor: nameLoading ? 'not-allowed' : 'pointer' }}>
                                        {nameLoading ? 'Saving...' : '✅ Save Name'}
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* Change Password */}
                        {tab === 'password' && (
                            <div>
                                <h2 style={{ color: 'white', fontSize: '18px', fontWeight: '700', margin: '0 0 6px 0' }}>🔑 Change Password</h2>
                                <p style={{ color: '#475569', fontSize: '13px', margin: '0 0 28px 0' }}>AI will analyse your new password strength in real time</p>
                                {pwMsg.text && (
                                    <div style={{ background: pwMsg.success ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', border: `1px solid ${pwMsg.success ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`, borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', color: pwMsg.success ? '#4ade80' : '#f87171', fontSize: '13px' }}>
                                        {pwMsg.success ? '✅' : '⚠️'} {pwMsg.text}
                                    </div>
                                )}
                                <form onSubmit={handleChangePassword}>
                                    <div style={{ marginBottom: '18px' }}>
                                        <label style={labelStyle}>Current Password</label>
                                        <div style={{ position: 'relative' }}>
                                            <input type={showPw.current ? 'text' : 'password'} value={pwForm.currentPassword} onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })} required placeholder="Enter current password" style={{ ...inputStyle, paddingRight: '46px' }} onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.5)'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.12)'} />
                                            {eyeBtn('current')}
                                        </div>
                                    </div>
                                    <div style={{ marginBottom: strength || strengthLoading ? '10px' : '18px' }}>
                                        <label style={labelStyle}>New Password</label>
                                        <div style={{ position: 'relative' }}>
                                            <input type={showPw.new ? 'text' : 'password'} value={pwForm.newPassword} onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })} required placeholder="Enter new password" style={{ ...inputStyle, paddingRight: '46px', border: `1px solid ${strength ? strength.color + '70' : 'rgba(255,255,255,0.12)'}` }} onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.5)'} onBlur={e => e.target.style.borderColor = strength ? strength.color + '70' : 'rgba(255,255,255,0.12)'} />
                                            {eyeBtn('new')}
                                        </div>
                                    </div>
                                    {(strengthLoading || strength) && (
                                        <div style={{ marginBottom: '18px', padding: '12px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.07)' }}>
                                            {strengthLoading ? (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', fontSize: '12px' }}>
                                                    <svg style={{ width: '13px', height: '13px', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" /></svg>
                                                    AI analysing password...
                                                </div>
                                            ) : strength && (
                                                <>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                                        <span style={{ fontSize: '11px', color: '#475569', fontWeight: '700' }}>🤖 AI STRENGTH</span>
                                                        <span style={{ fontSize: '12px', fontWeight: '800', color: strength.color }}>{strength.strength}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
                                                        {[1,2,3].map(s => <div key={s} style={{ flex: 1, height: '4px', borderRadius: '99px', background: getSegments() >= s ? strength.color : 'rgba(255,255,255,0.08)' }} />)}
                                                    </div>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: strength.tip ? '8px' : 0 }}>
                                                        <span style={{ fontSize: '11px', color: '#334155' }}>Score: {strength.score}/10</span>
                                                        <div style={{ display: 'flex', gap: '2px' }}>{[...Array(10)].map((_, i) => <div key={i} style={{ width: '12px', height: '3px', borderRadius: '2px', background: i < strength.score ? strength.color : 'rgba(255,255,255,0.07)' }} />)}</div>
                                                    </div>
                                                    {strength.tip && <div style={{ marginTop: '8px', padding: '7px 10px', background: strength.color + '12', borderRadius: '8px', borderLeft: '3px solid ' + strength.color, fontSize: '11px', color: '#94a3b8' }}>💡 {strength.tip}</div>}
                                                </>
                                            )}
                                        </div>
                                    )}
                                    <div style={{ marginBottom: '28px' }}>
                                        <label style={labelStyle}>Confirm New Password</label>
                                        <div style={{ position: 'relative' }}>
                                            <input type={showPw.confirm ? 'text' : 'password'} value={pwForm.confirmPassword} onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })} required placeholder="Confirm new password" style={{ ...inputStyle, paddingRight: '46px' }} onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.5)'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.12)'} />
                                            {eyeBtn('confirm')}
                                        </div>
                                    </div>
                                    <button type="submit" disabled={pwLoading} style={{ background: pwLoading ? 'rgba(59,130,246,0.3)' : 'linear-gradient(135deg,#3b82f6,#6366f1)', border: 'none', borderRadius: '12px', padding: '13px 32px', color: 'white', fontSize: '14px', fontWeight: '700', cursor: pwLoading ? 'not-allowed' : 'pointer' }}>
                                        {pwLoading ? 'Changing...' : '🔑 Change Password'}
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* Danger Zone — Delete Account */}
                        {tab === 'danger' && renderDeleteFlow()}

                    </div>
                </div>
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
    )
}

export default ProfileSettings