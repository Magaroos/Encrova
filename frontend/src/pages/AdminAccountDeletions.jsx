import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'

const AdminAccountDeletions = () => {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const { user } = useAuth()
    const navigate = useNavigate()

    useEffect(() => {
        if (user?.role !== 'admin') { navigate('/dashboard'); return }
        axios.get('/files/admin/stats').then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false))
    }, [])

    const deleted = data?.deletedAccounts || []

    // Group by reason for graph
    const reasonGroups = {}
    deleted.forEach(a => {
        const r = a.reason || 'No reason'
        reasonGroups[r] = (reasonGroups[r] || 0) + 1
    })
    const graphData = Object.entries(reasonGroups).sort((a, b) => b[1] - a[1])
    const maxVal = Math.max(...graphData.map(g => g[1]), 1)
    const colors = ['#ef4444', '#f97316', '#eab308', '#a855f7', '#06b6d4', '#3b82f6', '#22c55e', '#64748b', '#f43f5e', '#84cc16']

    const formatDate = (d) => d ? new Date(d).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'N/A'

    return (
        <div style={{ minHeight: '100vh', background: '#0f172a', fontFamily: "'Segoe UI', sans-serif" }}>
            {/* Navbar */}
            <div style={{ background: 'rgba(15,23,42,0.97)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '14px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '34px', height: '34px', background: 'linear-gradient(135deg,#3b82f6,#6366f1)', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '17px', height: '17px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                    </div>
                    <span style={{ color: 'white', fontWeight: '800', fontSize: '17px' }}>Encrova</span>
                    <span style={{ background: 'rgba(234,179,8,0.15)', border: '1px solid rgba(234,179,8,0.3)', color: '#fbbf24', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700' }}>⭐ Admin</span>
                </div>
                <button onClick={() => navigate('/admin')} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '9px', padding: '8px 16px', color: '#94a3b8', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>← Admin Panel</button>
            </div>

            <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '36px 20px 60px' }}>
                <div style={{ marginBottom: '28px' }}>
                    <h1 style={{ color: 'white', fontSize: '24px', fontWeight: '800', margin: '0 0 6px 0' }}>👤 Account Deletions</h1>
                    <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>Users who deleted their accounts and their reasons</p>
                </div>

                {/* Stat Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px', marginBottom: '28px' }}>
                    {[
                        { label: 'Total Deleted', value: deleted.length, color: '#ef4444' },
                        { label: 'Files Lost', value: deleted.reduce((s, a) => s + (a.filesDeleted || 0), 0), color: '#f97316' },
                        { label: 'Shares Lost', value: deleted.reduce((s, a) => s + (a.sharesDeleted || 0), 0), color: '#eab308' },
                    ].map((s, i) => (
                        <div key={i} style={{ background: s.color + '10', border: `1px solid ${s.color}25`, borderRadius: '14px', padding: '18px', textAlign: 'center' }}>
                            <p style={{ color: s.color, fontSize: '32px', fontWeight: '900', margin: '0 0 4px 0' }}>{s.value}</p>
                            <p style={{ color: '#475569', fontSize: '13px', margin: 0 }}>{s.label}</p>
                        </div>
                    ))}
                </div>

                {/* Graph — Deletions by Reason */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '28px', marginBottom: '24px' }}>
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '700', margin: '0 0 24px 0' }}>📊 Account Deletions by Reason</h3>
                    {loading ? <p style={{ color: '#475569', textAlign: 'center' }}>Loading...</p> : graphData.length === 0 ? (
                        <p style={{ color: '#334155', textAlign: 'center', padding: '24px' }}>No deleted accounts yet.</p>
                    ) : (
                        <div>
                            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', height: '220px', padding: '0 0 0 40px', position: 'relative' }}>
                                {/* Y axis */}
                                <div style={{ position: 'absolute', left: 0, top: 0, bottom: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                    {[maxVal, Math.ceil(maxVal * 0.75), Math.ceil(maxVal * 0.5), Math.ceil(maxVal * 0.25), 0].map((v, i) => (
                                        <span key={i} style={{ color: '#334155', fontSize: '10px', width: '30px', textAlign: 'right' }}>{v}</span>
                                    ))}
                                </div>
                                {/* Grid lines */}
                                <div style={{ position: 'absolute', left: '40px', right: 0, top: 0, bottom: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pointerEvents: 'none' }}>
                                    {[0, 1, 2, 3, 4].map(i => <div key={i} style={{ width: '100%', height: '1px', background: 'rgba(255,255,255,0.04)' }} />)}
                                </div>
                                {/* Bars */}
                                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', height: '180px', flex: 1 }}>
                                    {graphData.map(([reason, count], i) => (
                                        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', flex: 1 }}>
                                            <span style={{ color: colors[i % colors.length], fontSize: '12px', fontWeight: '800' }}>{count}</span>
                                            <div style={{ width: '100%', maxWidth: '56px', height: `${(count / maxVal) * 150}px`, minHeight: '4px', background: `linear-gradient(180deg,${colors[i % colors.length]},${colors[i % colors.length]}60)`, borderRadius: '6px 6px 0 0' }} />
                                            <span style={{ color: '#334155', fontSize: '9px', textAlign: 'center', lineHeight: 1.3, maxWidth: '56px', wordBreak: 'break-word' }}>{reason}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div style={{ borderTop: '2px solid rgba(255,255,255,0.08)', marginTop: '8px', paddingTop: '10px', textAlign: 'center' }}>
                                <span style={{ color: '#334155', fontSize: '11px' }}>Deletion Reason</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Deleted Accounts Cards */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '28px' }}>
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '700', margin: '0 0 20px 0' }}>Deleted Accounts ({deleted.length})</h3>
                    {deleted.length === 0 ? (
                        <p style={{ color: '#334155', textAlign: 'center', padding: '24px' }}>No accounts deleted yet.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            {deleted.map((a, i) => (
                                <div key={i} style={{ background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.12)', borderRadius: '14px', padding: '20px 22px' }}>
                                    {/* User info */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '44px', height: '44px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '17px', fontWeight: '800', color: '#f87171', flexShrink: 0 }}>
                                                {a.userName?.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p style={{ color: 'white', fontSize: '15px', fontWeight: '700', margin: '0 0 3px 0' }}>{a.userName}</p>
                                                <p style={{ color: '#64748b', fontSize: '12px', margin: 0 }}>{a.userEmail}</p>
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <p style={{ color: '#334155', fontSize: '10px', margin: '0 0 3px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Deleted on</p>
                                            <p style={{ color: '#475569', fontSize: '12px', fontWeight: '600', margin: 0 }}>{formatDate(a.deletedAt)}</p>
                                        </div>
                                    </div>
                                    {/* Stats */}
                                    <div style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
                                        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '8px 14px', flex: 1, textAlign: 'center' }}>
                                            <p style={{ color: '#f87171', fontSize: '16px', fontWeight: '800', margin: '0 0 2px 0' }}>{a.filesDeleted}</p>
                                            <p style={{ color: '#334155', fontSize: '10px', margin: 0 }}>Files Deleted</p>
                                        </div>
                                        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '8px 14px', flex: 1, textAlign: 'center' }}>
                                            <p style={{ color: '#f97316', fontSize: '16px', fontWeight: '800', margin: '0 0 2px 0' }}>{a.sharesDeleted}</p>
                                            <p style={{ color: '#334155', fontSize: '10px', margin: 0 }}>Shares Deleted</p>
                                        </div>
                                    </div>
                                    {/* Reason */}
                                    <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.18)', borderRadius: '10px', padding: '12px 16px' }}>
                                        <p style={{ color: '#475569', fontSize: '10px', fontWeight: '700', letterSpacing: '0.8px', margin: '0 0 5px 0', textTransform: 'uppercase' }}>Reason for Leaving</p>
                                        <p style={{ color: '#fca5a5', fontSize: '14px', fontWeight: '600', margin: 0 }}>💬 "{a.reason}"</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default AdminAccountDeletions