import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'

const AdminUsers = () => {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const { user } = useAuth()
    const navigate = useNavigate()

    useEffect(() => {
        if (user?.role !== 'admin') { navigate('/dashboard'); return }
        axios.get('/files/admin/stats').then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false))
    }, [])

    const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'

    // Build monthly registration data for graph
    const getMonthlyData = () => {
        if (!data?.users) return []
        const months = {}
        data.users.forEach(u => {
            const d = new Date(u.createdAt)
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
            const label = d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
            months[key] = { label, count: (months[key]?.count || 0) + 1 }
        })
        return Object.entries(months).sort((a, b) => a[0].localeCompare(b[0])).map(([, v]) => v)
    }

    const monthlyData = getMonthlyData()
    const maxVal = Math.max(...monthlyData.map(m => m.count), 1)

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
                    <h1 style={{ color: 'white', fontSize: '24px', fontWeight: '800', margin: '0 0 6px 0' }}>👥 Registered Users</h1>
                    <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>User registration overview and full user list</p>
                </div>

                {/* Stat Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px', marginBottom: '28px' }}>
                    {[
                        { label: 'Total Users', value: data?.totalUsers ?? 0, color: '#3b82f6' },
                        { label: 'Admin Users', value: data?.users?.filter(u => u.role === 'admin').length ?? 0, color: '#fbbf24' },
                        { label: 'Regular Users', value: data?.users?.filter(u => u.role !== 'admin').length ?? 0, color: '#22c55e' },
                    ].map((s, i) => (
                        <div key={i} style={{ background: s.color + '10', border: `1px solid ${s.color}25`, borderRadius: '14px', padding: '18px', textAlign: 'center' }}>
                            <p style={{ color: s.color, fontSize: '32px', fontWeight: '900', margin: '0 0 4px 0' }}>{s.value}</p>
                            <p style={{ color: '#475569', fontSize: '13px', margin: 0 }}>{s.label}</p>
                        </div>
                    ))}
                </div>

                {/* Graph */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '28px', marginBottom: '24px' }}>
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '700', margin: '0 0 24px 0' }}>📈 User Registrations Over Time</h3>
                    {loading ? <p style={{ color: '#475569', textAlign: 'center' }}>Loading...</p> : monthlyData.length === 0 ? (
                        <p style={{ color: '#334155', textAlign: 'center', padding: '24px' }}>No data yet</p>
                    ) : (
                        <div>
                            {/* Y axis + bars */}
                            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', height: '200px', padding: '0 0 0 40px', position: 'relative' }}>
                                {/* Y axis labels */}
                                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', paddingBottom: '20px' }}>
                                    {[maxVal, Math.ceil(maxVal * 0.75), Math.ceil(maxVal * 0.5), Math.ceil(maxVal * 0.25), 0].map((v, i) => (
                                        <span key={i} style={{ color: '#334155', fontSize: '10px', textAlign: 'right', width: '30px' }}>{v}</span>
                                    ))}
                                </div>
                                {/* Grid lines */}
                                <div style={{ position: 'absolute', left: '40px', right: 0, top: 0, bottom: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pointerEvents: 'none' }}>
                                    {[0, 1, 2, 3, 4].map(i => (
                                        <div key={i} style={{ width: '100%', height: '1px', background: 'rgba(255,255,255,0.04)' }} />
                                    ))}
                                </div>
                                {/* Bars */}
                                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', height: '180px', flex: 1 }}>
                                    {monthlyData.map((m, i) => (
                                        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', flex: 1 }}>
                                            <span style={{ color: '#3b82f6', fontSize: '11px', fontWeight: '700' }}>{m.count}</span>
                                            <div style={{ width: '100%', maxWidth: '48px', height: `${(m.count / maxVal) * 150}px`, minHeight: '4px', background: 'linear-gradient(180deg,#3b82f6,#6366f1)', borderRadius: '6px 6px 0 0', transition: 'height 0.4s' }} />
                                            <span style={{ color: '#334155', fontSize: '9px', textAlign: 'center', lineHeight: 1.2, maxWidth: '48px', wordBreak: 'break-word' }}>{m.label}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div style={{ borderTop: '2px solid rgba(255,255,255,0.08)', marginTop: '8px', paddingTop: '10px', textAlign: 'center' }}>
                                <span style={{ color: '#334155', fontSize: '11px' }}>Month / Year</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Users Table */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '28px' }}>
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '700', margin: '0 0 20px 0' }}>All Registered Users ({data?.users?.length ?? 0})</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                                    {['#', 'Name', 'Email', 'Role', 'Joined On'].map((h, i) => (
                                        <th key={i} style={{ color: '#475569', fontSize: '11px', fontWeight: '700', letterSpacing: '0.5px', padding: '10px 14px', textAlign: 'left', textTransform: 'uppercase' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {data?.users?.map((u, i) => (
                                    <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                    >
                                        <td style={{ padding: '12px 14px', color: '#334155', fontSize: '12px' }}>{i + 1}</td>
                                        <td style={{ padding: '12px 14px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg,#3b82f6,#6366f1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '800', color: 'white', flexShrink: 0 }}>
                                                    {u.name?.charAt(0).toUpperCase()}
                                                </div>
                                                <span style={{ color: '#e2e8f0', fontSize: '14px', fontWeight: '600' }}>{u.name}</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '12px 14px', color: '#64748b', fontSize: '13px' }}>{u.email}</td>
                                        <td style={{ padding: '12px 14px' }}>
                                            <span style={{ padding: '3px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: '700', background: u.role === 'admin' ? 'rgba(234,179,8,0.15)' : 'rgba(59,130,246,0.1)', color: u.role === 'admin' ? '#fbbf24' : '#60a5fa', border: u.role === 'admin' ? '1px solid rgba(234,179,8,0.3)' : '1px solid rgba(59,130,246,0.2)' }}>
                                                {u.role === 'admin' ? '⭐ Admin' : '👤 User'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px 14px', color: '#64748b', fontSize: '13px' }}>{formatDate(u.createdAt)}</td>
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

export default AdminUsers