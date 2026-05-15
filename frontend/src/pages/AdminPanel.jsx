import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'

const AdminPanel = () => {
    const [logs, setLogs] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const { user } = useAuth()
    const navigate = useNavigate()

    useEffect(() => {
        if (user?.role !== 'admin') { navigate('/dashboard'); return }
        fetchAllLogs()
    }, [])

    const fetchAllLogs = async () => {
        try {
            const res = await axios.get('/files/admin/logs')
            setLogs(res.data.logs)
        } catch (err) { console.log(err) }
        finally { setLoading(false) }
    }

    const filtered = logs.filter(log =>
        log.fileName?.toLowerCase().includes(search.toLowerCase()) ||
        log.accessedBy?.toLowerCase().includes(search.toLowerCase())
    )

    const successCount = logs.filter(l => l.status === 'success').length
    const failedCount = logs.filter(l => l.status !== 'success').length

    const reasonColor = (reason) => {
        if (!reason) return '#64748b'
        if (reason.includes('expired')) return '#ef4444'
        if (reason.includes('password')) return '#f97316'
        if (reason.includes('limit')) return '#eab308'
        if (reason.includes('unauthorized')) return '#a855f7'
        return '#64748b'
    }

    return (
        <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)', position: 'relative' }}>
            <div style={{ position: 'fixed', top: '5%', left: '5%', width: '300px', height: '300px', background: 'rgba(234,179,8,0.05)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />
            <div style={{ position: 'fixed', bottom: '5%', right: '5%', width: '350px', height: '350px', background: 'rgba(99,102,241,0.06)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

            {/* Navbar */}
            <div style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '14px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 16px rgba(59,130,246,0.4)' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <span style={{ color: 'white', fontWeight: '800', fontSize: '18px' }}>Encrova</span>
                    <span style={{ background: 'rgba(234,179,8,0.15)', border: '1px solid rgba(234,179,8,0.3)', color: '#fbbf24', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700' }}>⭐ Admin</span>
                </div>
                <button onClick={() => navigate('/dashboard')} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', padding: '8px 18px', color: '#94a3b8', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>← Dashboard</button>
            </div>

            <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '36px 20px', position: 'relative', zIndex: 10 }}>
                <div style={{ marginBottom: '24px' }}>
                    <h1 style={{ color: 'white', fontSize: '24px', fontWeight: '800', margin: '0 0 6px 0' }}>Admin Panel</h1>
                    <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>All activity logs across the entire system</p>
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '24px' }}>
                    {[
                        { label: 'Total Logs', value: logs.length, color: '#60a5fa', bg: 'rgba(59,130,246,0.1)', border: 'rgba(59,130,246,0.2)' },
                        { label: 'Successful', value: successCount, color: '#4ade80', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.2)' },
                        { label: 'Failed', value: failedCount, color: '#f87171', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)' },
                    ].map((s, i) => (
                        <div key={i} style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: '16px', padding: '18px 20px' }}>
                            <p style={{ color: '#64748b', fontSize: '11px', fontWeight: '600', letterSpacing: '0.5px', margin: '0 0 6px 0' }}>{s.label.toUpperCase()}</p>
                            <p style={{ color: s.color, fontSize: '28px', fontWeight: '800', margin: 0 }}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Search */}
                <div style={{ position: 'relative', marginBottom: '20px' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: '#475569' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        type="text" placeholder="Search by file name or email..."
                        value={search} onChange={e => setSearch(e.target.value)}
                        style={{ width: '100%', boxSizing: 'border-box', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '12px 16px 12px 40px', color: 'white', fontSize: '14px', outline: 'none' }}
                        onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.5)'}
                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                    />
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px 0' }}>
                        <svg style={{ width: '32px', height: '32px', color: '#3b82f6', margin: '0 auto 12px', display: 'block', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        <p style={{ color: '#475569' }}>Loading logs...</p>
                        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
                    </div>
                ) : filtered.length === 0 ? (
                    <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '60px 20px', textAlign: 'center' }}>
                        <p style={{ color: '#475569', fontSize: '15px', margin: 0 }}>No logs found</p>
                    </div>
                ) : (
                    <div style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', overflow: 'hidden' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.2fr 1.4fr 1fr 0.7fr 1fr', background: 'rgba(59,130,246,0.15)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '14px 20px' }}>
                            {['File Name', 'Accessed By', 'Time', 'IP Address', 'Status', 'Reason'].map((h, i) => (
                                <p key={i} style={{ color: '#94a3b8', fontSize: '11px', fontWeight: '700', letterSpacing: '0.5px', margin: 0 }}>{h.toUpperCase()}</p>
                            ))}
                        </div>
                        {filtered.map((log, index) => (
                            <div key={log._id} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.2fr 1.4fr 1fr 0.7fr 1fr', padding: '14px 20px', borderBottom: index < filtered.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none', background: index % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)', alignItems: 'center' }}>
                                <p style={{ color: '#e2e8f0', fontSize: '13px', margin: 0, fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', paddingRight: '8px' }}>{log.fileName}</p>
                                <p style={{ color: '#94a3b8', fontSize: '12px', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', paddingRight: '8px' }}>{log.accessedBy}</p>
                                <p style={{ color: '#64748b', fontSize: '12px', margin: 0 }}>{new Date(log.accessedAt).toLocaleString()}</p>
                                <p style={{ color: '#64748b', fontSize: '12px', margin: 0, fontFamily: 'monospace' }}>{log.ipAddress}</p>
                                <div>
                                    <span style={{ padding: '3px 8px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', background: log.status === 'success' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)', color: log.status === 'success' ? '#4ade80' : '#f87171', border: log.status === 'success' ? '1px solid rgba(34,197,94,0.3)' : '1px solid rgba(239,68,68,0.3)' }}>
                                        {log.status === 'success' ? '✓' : '✗'}
                                    </span>
                                </div>
                                <p style={{ color: reasonColor(log.failReason), fontSize: '12px', margin: 0 }}>{log.failReason || '—'}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default AdminPanel
