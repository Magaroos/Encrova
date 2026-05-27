import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'

const Profile = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [stats, setStats] = useState({
        totalFiles: 0, totalDownloads: 0, filesShared: 0, expiringSoon: 0,
        activeShares: 0, revokedShares: 0, groupShares: 0,
        failedAttempts: 0, storageUsed: 0, oneTimeFiles: 0, memberSince: null
    })

    useEffect(() => {
        axios.get('/files/stats').then(r => setStats(r.data)).catch(() => {})
    }, [])

    const handleLogout = () => { logout(); navigate('/login') }

    const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }) : 'N/A'
    const formatStorage = (b) => {
        if (!b) return '0 KB'
        if (b < 1024) return `${b} B`
        if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`
        return `${(b / 1048576).toFixed(1)} MB`
    }

    const statCards = [
        { value: stats.totalFiles, label: 'Files Uploaded', icon: '📁', color: '#3b82f6' },
        { value: stats.totalDownloads, label: 'Downloads', icon: '⬇️', color: '#22c55e' },
        { value: stats.filesShared, label: 'Files Shared', icon: '🔗', color: '#a855f7' },
        { value: stats.activeShares, label: 'Active Shares', icon: '✅', color: '#10b981' },
        { value: stats.revokedShares, label: 'Revoked', icon: '🚫', color: '#ef4444' },
        { value: stats.groupShares, label: 'Group Shares', icon: '📦', color: '#f59e0b' },
        { value: stats.failedAttempts, label: 'Failed Attempts', icon: '⛔', color: '#f97316' },
        { value: stats.expiringSoon, label: 'Expiring Soon', icon: '⏱️', color: '#eab308' },
        { value: stats.oneTimeFiles, label: 'One-Time DL', icon: '1️⃣', color: '#06b6d4' },
        { value: formatStorage(stats.storageUsed), label: 'Storage Used', icon: '💾', color: '#8b5cf6' },
    ]

    const securityItems = [
        { icon: '🔒', label: 'AES-256 Encryption', sub: 'Military-grade file encryption', color: '#22c55e' },
        { icon: '🪙', label: 'JWT Authentication', sub: 'Token expires in 7 days', color: '#3b82f6' },
        { icon: '#️⃣', label: 'bcrypt Hashing', sub: 'Passwords never stored plain', color: '#a855f7' },
        { icon: '⏰', label: 'Auto-Expiry Cron', sub: 'Cleanup runs every hour', color: '#f97316' },
        { icon: '🤖', label: 'AI Chatbot', sub: 'MongoDB-synced assistant', color: '#06b6d4' },
        { icon: '🛡️', label: 'RBAC System', sub: 'Role-based access control', color: '#f59e0b' },
    ]

    const quickLinks = [
        { icon: '📁', label: 'My Files', path: '/dashboard', color: '#3b82f6' },
        { icon: '📜', label: 'Share History', path: '/history', color: '#a855f7' },
        { icon: '⬇️', label: 'Downloads', path: '/downloads', color: '#22c55e' },
        { icon: '📋', label: 'Audit Logs', path: '/logs/all', color: '#f97316' },
        { icon: '⚙️', label: 'Settings', path: '/profile/settings', color: '#64748b' },
        { icon: '👥', label: 'Shared With Me', path: '/shared', color: '#10b981' },
    ]

    const sectionBar = (color) => (
        <span style={{ width: '4px', height: '18px', background: color, borderRadius: '99px', display: 'inline-block', flexShrink: 0 }} />
    )

    return (
        <div style={{ minHeight: '100vh', background: '#0f172a', fontFamily: "'Segoe UI', sans-serif" }}>

            {/* Navbar */}
            <div style={{ background: 'rgba(15,23,42,0.97)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '13px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
                    <div style={{ width: '34px', height: '34px', background: 'linear-gradient(135deg,#3b82f6,#6366f1)', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 14px rgba(59,130,246,0.35)' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '17px', height: '17px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <span style={{ color: 'white', fontWeight: '800', fontSize: '17px' }}>Encrova</span>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => navigate('/profile/settings')} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '9px', padding: '8px 16px', color: '#94a3b8', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>⚙️ Settings</button>
                    <button onClick={() => navigate('/dashboard')} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '9px', padding: '8px 16px', color: '#94a3b8', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>← Dashboard</button>
                </div>
            </div>

            {/* Banner */}
            <div style={{ position: 'relative', height: '140px', background: 'linear-gradient(135deg,#1e3a5f 0%,#1e1b4b 50%,#0f172a 100%)', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '240px', height: '240px', background: 'rgba(99,102,241,0.18)', borderRadius: '50%', filter: 'blur(50px)' }} />
                <div style={{ position: 'absolute', bottom: '-60px', left: '8%', width: '300px', height: '300px', background: 'rgba(59,130,246,0.12)', borderRadius: '50%', filter: 'blur(70px)' }} />
                <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.035) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
                <div style={{ position: 'absolute', right: '32px', bottom: '18px', display: 'flex', gap: '18px' }}>
                    {['AES-256', 'JWT', 'bcrypt', 'RBAC', 'AI-Powered'].map((t, i) => (
                        <span key={i} style={{ color: 'rgba(182, 164, 164, 0.1)', fontSize: '10px', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase' }}>{t}</span>
                    ))}
                </div>
            </div>

            {/* Content */}
            <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 24px 60px' }}>

                {/* Avatar + Action Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '-56px', marginBottom: '22px' }}>
                    <div style={{ position: 'relative' }}>
                        <div style={{ width: '112px', height: '112px', background: 'linear-gradient(135deg,#3b82f6,#6366f1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '42px', fontWeight: '900', color: 'white', border: '4px solid #0f172a', boxShadow: '0 0 0 2px rgba(99,102,241,0.35), 0 8px 32px rgba(59,130,246,0.3)' }}>
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ position: 'absolute', bottom: '7px', right: '7px', width: '18px', height: '18px', background: '#22c55e', borderRadius: '50%', border: '3px solid #0f172a' }} />
                    </div>
                    <div style={{ display: 'flex', gap: '10px', paddingBottom: '8px' }}>
                        <button onClick={() => navigate('/profile/settings')} style={{ background: 'linear-gradient(135deg,#3b82f6,#6366f1)', border: 'none', borderRadius: '10px', padding: '10px 22px', color: 'white', fontSize: '13px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 16px rgba(59,130,246,0.35)' }}>
                            ✏️ Edit Profile
                        </button>
                        <button onClick={handleLogout} style={{ background: 'rgba(239,68,68,0.09)', border: '1px solid rgba(239,68,68,0.28)', borderRadius: '10px', padding: '10px 22px', color: '#f87171', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                            Logout
                        </button>
                    </div>
                </div>

                {/* Name + Meta */}
                <div style={{ marginBottom: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px', flexWrap: 'wrap' }}>
                        <h1 style={{ color: 'white', fontSize: '28px', fontWeight: '800', margin: 0 }}>{user?.name}</h1>
                        <span style={{ padding: '4px 14px', borderRadius: '99px', fontSize: '12px', fontWeight: '700', background: user?.role === 'admin' ? 'rgba(234,179,8,0.15)' : 'rgba(59,130,246,0.15)', color: user?.role === 'admin' ? '#fbbf24' : '#60a5fa', border: user?.role === 'admin' ? '1px solid rgba(234,179,8,0.3)' : '1px solid rgba(59,130,246,0.3)' }}>
                            {user?.role === 'admin' ? '⭐ Admin' : '👤 User'}
                        </span>
                    </div>
                    <p style={{ color: '#64748b', fontSize: '15px', margin: '0 0 12px 0' }}>{user?.email}</p>
                    <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                        <span style={{ color: '#475569', fontSize: '13px' }}>📅 Member since {formatDate(stats.memberSince)}</span>
                        <span style={{ color: '#475569', fontSize: '13px' }}>🔒 {stats.totalFiles} files secured</span>
                        <span style={{ color: '#475569', fontSize: '13px' }}>🔗 {stats.filesShared} files shared</span>
                        <span style={{ color: '#475569', fontSize: '13px' }}>⬇️ {stats.totalDownloads} total downloads</span>
                    </div>
                </div>

                {/* Divider */}
                <div style={{ height: '1px', background: 'linear-gradient(90deg, rgba(59,130,246,0.3), rgba(99,102,241,0.1), transparent)', marginBottom: '24px' }} />

                {/* Two-column grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 310px', gap: '20px' }}>

                    {/* LEFT */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                        {/* Stats */}
                        <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '24px' }}>
                            <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '700', margin: '0 0 18px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {sectionBar('linear-gradient(180deg,#3b82f6,#6366f1)')}
                                Activity Statistics
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                {statCards.map((s, i) => (
                                    <div key={i} style={{ background: `${s.color}0d`, border: `1px solid ${s.color}22`, borderRadius: '12px', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <span style={{ fontSize: '20px' }}>{s.icon}</span>
                                        <div>
                                            <p style={{ color: s.color, fontSize: '22px', fontWeight: '800', margin: '0 0 1px 0', lineHeight: 1 }}>{s.value}</p>
                                            <p style={{ color: '#475569', fontSize: '11px', margin: 0 }}>{s.label}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Quick Links */}
                        <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '24px' }}>
                            <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '700', margin: '0 0 18px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {sectionBar('linear-gradient(180deg,#a855f7,#6366f1)')}
                                Quick Navigation
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                                {quickLinks.map((l, i) => (
                                    <button key={i} onClick={() => navigate(l.path)}
                                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '13px', padding: '18px 10px', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' }}
                                        onMouseEnter={e => { e.currentTarget.style.background = `${l.color}18`; e.currentTarget.style.borderColor = `${l.color}40`; e.currentTarget.style.transform = 'translateY(-3px)' }}
                                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.transform = 'translateY(0)' }}
                                    >
                                        <p style={{ fontSize: '22px', margin: '0 0 7px 0' }}>{l.icon}</p>
                                        <p style={{ color: '#94a3b8', fontSize: '11px', fontWeight: '600', margin: 0 }}>{l.label}</p>
                                    </button>
                                ))}
                            </div>
                        </div>

                    </div>

                    {/* RIGHT */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                        {/* Account Info */}
                        <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '22px' }}>
                            <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '700', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {sectionBar('linear-gradient(180deg,#22c55e,#10b981)')}
                                Account Info
                            </h3>
                            {[
                                { label: 'Full Name', value: user?.name },
                                { label: 'Email Address', value: user?.email },
                                { label: 'Account Role', value: user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1) },
                                { label: 'Member Since', value: formatDate(stats.memberSince) },
                            ].map((item, i, arr) => (
                                <div key={i} style={{ padding: '11px 0', borderBottom: i < arr.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                                    <p style={{ color: '#334155', fontSize: '10px', fontWeight: '700', letterSpacing: '0.8px', margin: '0 0 4px 0', textTransform: 'uppercase' }}>{item.label}</p>
                                    <p style={{ color: '#cbd5e1', fontSize: '13px', fontWeight: '500', margin: 0, wordBreak: 'break-all' }}>{item.value}</p>
                                </div>
                            ))}
                        </div>

                        {/* Security Status */}
                        <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '22px' }}>
                            <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '700', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {sectionBar('linear-gradient(180deg,#f97316,#eab308)')}
                                Security Status
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {securityItems.map((s, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', background: `${s.color}08`, border: `1px solid ${s.color}18`, borderRadius: '10px' }}>
                                        <span style={{ fontSize: '15px' }}>{s.icon}</span>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ color: '#e2e8f0', fontSize: '12px', fontWeight: '600', margin: '0 0 1px 0' }}>{s.label}</p>
                                            <p style={{ color: '#334155', fontSize: '10px', margin: 0 }}>{s.sub}</p>
                                        </div>
                                        <span style={{ fontSize: '9px', fontWeight: '800', color: s.color, background: `${s.color}18`, border: `1px solid ${s.color}30`, borderRadius: '99px', padding: '2px 8px', letterSpacing: '0.5px' }}>ACTIVE</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    )
}

export default Profile