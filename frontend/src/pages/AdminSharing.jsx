import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'

const AdminSharing = () => {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const { user } = useAuth()
    const navigate = useNavigate()

    useEffect(() => {
        if (user?.role !== 'admin') { navigate('/dashboard'); return }
        axios.get('/files/admin/stats').then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false))
    }, [])

    const barColor = '#a855f7'

    const graphData = data ? [
        { label: 'Total Files', value: data.totalFiles, color: '#3b82f6' },
        { label: 'Shared', value: data.sharedFiles, color: '#a855f7' },
        { label: 'Not Shared', value: data.unsharedFiles, color: '#64748b' },
    ] : []

    const maxVal = Math.max(...graphData.map(g => g.value), 1)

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
                    <h1 style={{ color: 'white', fontSize: '24px', fontWeight: '800', margin: '0 0 6px 0' }}>🔗 File Sharing Overview</h1>
                    <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>Shared vs unshared files across all users</p>
                </div>

                {/* Stat Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px', marginBottom: '28px' }}>
                    {[
                        { label: 'Total Files', value: data?.totalFiles ?? 0, color: '#3b82f6' },
                        { label: 'Shared Files', value: data?.sharedFiles ?? 0, color: '#a855f7' },
                        { label: 'Not Shared', value: data?.unsharedFiles ?? 0, color: '#64748b' },
                    ].map((s, i) => (
                        <div key={i} style={{ background: s.color + '10', border: `1px solid ${s.color}25`, borderRadius: '14px', padding: '18px', textAlign: 'center' }}>
                            <p style={{ color: s.color, fontSize: '32px', fontWeight: '900', margin: '0 0 4px 0' }}>{s.value}</p>
                            <p style={{ color: '#475569', fontSize: '13px', margin: 0 }}>{s.label}</p>
                        </div>
                    ))}
                </div>

                {/* Graph */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '28px', marginBottom: '24px' }}>
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '700', margin: '0 0 24px 0' }}>📊 File Sharing Distribution</h3>
                    {loading ? <p style={{ color: '#475569', textAlign: 'center' }}>Loading...</p> : (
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
                                <div style={{ display: 'flex', gap: '40px', alignItems: 'flex-end', height: '180px', flex: 1, justifyContent: 'center' }}>
                                    {graphData.map((g, i) => (
                                        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', width: '80px' }}>
                                            <span style={{ color: g.color, fontSize: '13px', fontWeight: '800' }}>{g.value}</span>
                                            <div style={{ width: '60px', height: `${(g.value / maxVal) * 150}px`, minHeight: '4px', background: `linear-gradient(180deg,${g.color},${g.color}80)`, borderRadius: '8px 8px 0 0' }} />
                                            <span style={{ color: '#475569', fontSize: '11px', textAlign: 'center' }}>{g.label}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div style={{ borderTop: '2px solid rgba(255,255,255,0.08)', marginTop: '8px', paddingTop: '10px', textAlign: 'center' }}>
                                <span style={{ color: '#334155', fontSize: '11px' }}>File Categories</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Per User Table */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '28px' }}>
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '700', margin: '0 0 20px 0' }}>Per User File Sharing Breakdown</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                                    {['User', 'Email', 'Total Files', 'Shared', 'Not Shared', 'Active Shares'].map((h, i) => (
                                        <th key={i} style={{ color: '#475569', fontSize: '11px', fontWeight: '700', padding: '10px 14px', textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {data?.shareDetails?.map((u, i) => (
                                    <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                    >
                                        <td style={{ padding: '13px 14px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div style={{ width: '30px', height: '30px', background: 'linear-gradient(135deg,#a855f7,#6366f1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '800', color: 'white' }}>
                                                    {u.name?.charAt(0).toUpperCase()}
                                                </div>
                                                <span style={{ color: '#e2e8f0', fontSize: '13px', fontWeight: '600' }}>{u.name}</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '13px 14px', color: '#64748b', fontSize: '12px' }}>{u.email}</td>
                                        <td style={{ padding: '13px 14px', color: '#3b82f6', fontSize: '14px', fontWeight: '700', textAlign: 'center' }}>{u.totalFiles}</td>
                                        <td style={{ padding: '13px 14px', color: '#a855f7', fontSize: '14px', fontWeight: '700', textAlign: 'center' }}>{u.sharedFiles}</td>
                                        <td style={{ padding: '13px 14px', color: '#64748b', fontSize: '14px', fontWeight: '700', textAlign: 'center' }}>{u.unsharedFiles}</td>
                                        <td style={{ padding: '13px 14px', color: '#22c55e', fontSize: '14px', fontWeight: '700', textAlign: 'center' }}>{u.activeShares}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AdminSharing