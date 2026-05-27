import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'

const AdminPanel = () => {
    const [logs, setLogs] = useState([])
    const [adminStats, setAdminStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const { user } = useAuth()
    const navigate = useNavigate()

    useEffect(() => {
        if (user?.role !== 'admin') { navigate('/dashboard'); return }
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            const [logsRes, statsRes] = await Promise.all([
                axios.get('/files/admin/logs'),
                axios.get('/files/admin/stats')
            ])
            setLogs(logsRes.data.logs)
            setAdminStats(statsRes.data)
        } catch (err) { console.log(err) }
        finally { setLoading(false) }
    }

    const goToPage = (path) => { navigate(path) }

    const filtered = logs.filter(log =>
        log.fileName?.toLowerCase().includes(search.toLowerCase()) ||
        log.accessedBy?.toLowerCase().includes(search.toLowerCase())
    )

    const successCount = logs.filter(l => l.status === 'success').length
    const failedCount = logs.filter(l => l.status !== 'success').length

    const formatDate = (d) => d ? new Date(d).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'N/A'
    const formatDateShort = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'

    const reasonColor = (reason) => {
        if (!reason) return '#64748b'
        if (reason.includes('expired')) return '#ef4444'
        if (reason.includes('password')) return '#f97316'
        if (reason.includes('limit')) return '#eab308'
        if (reason.includes('unauthorized')) return '#a855f7'
        return '#64748b'
    }

    // Top 4 stat cards
    const statCards = [
        {
            key: 'users',
            icon: '👥',
            label: 'Total Users',
            value: adminStats?.totalUsers ?? '...',
            color: '#3b82f6',
            bg: 'rgba(59,130,246,0.1)',
            border: 'rgba(59,130,246,0.2)',
            desc: 'Click to view all users',
            path: '/admin/users'
        },
        {
            key: 'sharing',
            icon: '🔗',
            label: 'File Sharing',
            value: adminStats ? `${adminStats.sharedFiles}/${adminStats.totalFiles}` : '...',
            color: '#a855f7',
            bg: 'rgba(168,85,247,0.1)',
            border: 'rgba(168,85,247,0.2)',
            desc: 'Shared / Total files',
            path: '/admin/sharing'
        },
        {
            key: 'deletions',
            icon: '⛔',
            label: 'Failed Attempts',
            value: logs.filter(l => l.status !== 'success').length,
            color: '#f97316',
            bg: 'rgba(249,115,22,0.1)',
            border: 'rgba(249,115,22,0.2)',
            desc: 'Failed file access attempts',
            path: '/admin/failed'
        },
        {
            key: 'accounts',
            icon: '👤',
            label: 'Account Deletions',
            value: adminStats?.totalDeletedAccounts ?? '...',
            color: '#ef4444',
            bg: 'rgba(239,68,68,0.1)',
            border: 'rgba(239,68,68,0.2)',
            desc: 'Click to see reasons',
            path: '/admin/deletions'
        },
    ]

    const sectionHeader = (icon, title, count, color) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{ width: '42px', height: '42px', background: color + '18', border: `1px solid ${color}30`, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                {icon}
            </div>
            <div>
                <h2 style={{ color: 'white', fontSize: '18px', fontWeight: '800', margin: 0 }}>{title}</h2>
                {count !== undefined && <p style={{ color: '#475569', fontSize: '13px', margin: 0 }}>{count} records found</p>}
            </div>
        </div>
    )

    const card = (children, extraStyle = {}) => (
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '28px', marginBottom: '24px', ...extraStyle }}>
            {children}
        </div>
    )

    return (
        <div style={{ minHeight: '100vh', background: '#0f172a', fontFamily: "'Segoe UI', sans-serif" }}>
            <div style={{ position: 'fixed', top: '5%', left: '5%', width: '300px', height: '300px', background: 'rgba(234,179,8,0.05)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />
            <div style={{ position: 'fixed', bottom: '5%', right: '5%', width: '350px', height: '350px', background: 'rgba(99,102,241,0.06)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

            {/* Navbar */}
            <div style={{ background: 'rgba(15,23,42,0.97)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '14px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg,#3b82f6,#6366f1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <span style={{ color: 'white', fontWeight: '800', fontSize: '18px' }}>Encrova</span>
                    <span style={{ background: 'rgba(234,179,8,0.15)', border: '1px solid rgba(234,179,8,0.3)', color: '#fbbf24', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700' }}>⭐ Admin</span>
                </div>
                <button onClick={() => navigate('/dashboard')} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', padding: '8px 18px', color: '#94a3b8', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>← Dashboard</button>
            </div>

            <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '36px 20px', position: 'relative', zIndex: 10 }}>

                {/* Header */}
                <div style={{ marginBottom: '28px' }}>
                    <h1 style={{ color: 'white', fontSize: '26px', fontWeight: '800', margin: '0 0 6px 0' }}>Admin Panel</h1>
                    <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>Complete overview of Encrova platform activity</p>
                </div>

                {/* ── 4 STAT CARDS ── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px', marginBottom: '32px' }}>
                    {statCards.map((s, i) => (
                        <div key={i} onClick={() => goToPage(s.path)}
                            style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: '18px', padding: '22px 20px', cursor: 'pointer', transition: 'all 0.2s', position: 'relative', overflow: 'hidden' }}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 8px 24px ${s.color}20` }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}
                        >
                            <div style={{ position: 'absolute', top: '-10px', right: '-10px', width: '70px', height: '70px', background: s.color + '10', borderRadius: '50%' }} />
                            <p style={{ fontSize: '24px', margin: '0 0 10px 0' }}>{s.icon}</p>
                            <p style={{ color: s.color, fontSize: '30px', fontWeight: '900', margin: '0 0 4px 0', lineHeight: 1 }}>{s.value}</p>
                            <p style={{ color: 'white', fontSize: '13px', fontWeight: '700', margin: '0 0 4px 0' }}>{s.label}</p>
                            <p style={{ color: '#334155', fontSize: '11px', margin: 0 }}>{s.desc}</p>
                            <div style={{ position: 'absolute', bottom: '14px', right: '16px', color: s.color, fontSize: '16px', opacity: 0.6 }}>↓</div>
                        </div>
                    ))}
                </div>

                {/* ── SECTION 5: ACCESS LOGS (original) ── */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '28px' }}>
                    {sectionHeader('📋', 'All Access Logs', logs.length, '#60a5fa')}

                    {/* Log Stats */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '12px', marginBottom: '20px' }}>
                        {[
                            { label: 'Total Logs', value: logs.length, color: '#60a5fa' },
                            { label: 'Successful', value: successCount, color: '#4ade80' },
                            { label: 'Failed', value: failedCount, color: '#f87171' },
                        ].map((s, i) => (
                            <div key={i} style={{ background: s.color + '10', border: `1px solid ${s.color}20`, borderRadius: '12px', padding: '14px', textAlign: 'center' }}>
                                <p style={{ color: s.color, fontSize: '24px', fontWeight: '800', margin: '0 0 3px 0' }}>{s.value}</p>
                                <p style={{ color: '#475569', fontSize: '11px', margin: 0 }}>{s.label}</p>
                            </div>
                        ))}
                    </div>

                    {/* Search */}
                    <div style={{ position: 'relative', marginBottom: '20px' }}>
                        <input
                            type="text" placeholder="Search by file name or email..."
                            value={search} onChange={e => setSearch(e.target.value)}
                            style={{ width: '100%', boxSizing: 'border-box', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '12px 16px 12px 40px', color: 'white', fontSize: '14px', outline: 'none' }}
                        />
                        <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#475569', fontSize: '14px' }}>🔍</span>
                    </div>

                    {/* Logs Table */}
                    {loading ? <p style={{ color: '#475569', textAlign: 'center', padding: '24px' }}>Loading...</p> : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                                        {['File Name', 'Accessed By', 'Time', 'IP Address', 'Status', 'Reason'].map((h, i) => (
                                            <th key={i} style={{ color: '#475569', fontSize: '11px', fontWeight: '700', letterSpacing: '0.5px', padding: '10px 14px', textAlign: 'left', textTransform: 'uppercase' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((log, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s' }}
                                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                        >
                                            <td style={{ padding: '12px 14px', color: '#e2e8f0', fontSize: '13px', fontWeight: '500' }}>{log.fileName}</td>
                                            <td style={{ padding: '12px 14px', color: '#64748b', fontSize: '13px' }}>{log.accessedBy}</td>
                                            <td style={{ padding: '12px 14px', color: '#64748b', fontSize: '12px' }}>{new Date(log.accessedAt).toLocaleString('en-GB')}</td>
                                            <td style={{ padding: '12px 14px', color: '#475569', fontSize: '12px', fontFamily: 'monospace' }}>{log.ipAddress || '—'}</td>
                                            <td style={{ padding: '12px 14px' }}>
                                                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: log.status === 'success' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)', border: `1px solid ${log.status === 'success' ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px' }}>
                                                    {log.status === 'success' ? '✓' : '✗'}
                                                </div>
                                            </td>
                                            <td style={{ padding: '12px 14px', color: reasonColor(log.failReason), fontSize: '12px', fontWeight: '500' }}>
                                                {log.failReason || '—'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {filtered.length === 0 && (
                                <p style={{ color: '#334155', textAlign: 'center', padding: '24px', fontSize: '14px' }}>No logs found matching your search.</p>
                            )}
                        </div>
                    )}
                </div>

            </div>
        </div>
    )
}

export default AdminPanel