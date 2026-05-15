import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'

const History = () => {
    const [activeTab, setActiveTab] = useState('shared')
    const [shareHistory, setShareHistory] = useState([])
    const [downloadHistory, setDownloadHistory] = useState([])
    const [loading, setLoading] = useState(true)
    const [currentTime, setCurrentTime] = useState(new Date())
    const navigate = useNavigate()

    useEffect(() => {
        fetchAll()
        const interval = setInterval(() => setCurrentTime(new Date()), 60000)
        return () => clearInterval(interval)
    }, [])

    const fetchAll = async () => {
        try {
            const [shareRes, downloadRes] = await Promise.all([
                axios.get('/files/sharehistory'),
                axios.get('/files/downloadhistory')
            ])
            setShareHistory(shareRes.data.shareHistory)
            setDownloadHistory(downloadRes.data.history)
        } catch (err) {
            console.log(err)
        } finally {
            setLoading(false)
        }
    }

    const getExpiryText = (expiryDate) => {
        if (!expiryDate) return null
        const diff = new Date(expiryDate) - currentTime
        if (diff <= 0) return { text: 'Expired', color: '#ef4444' }
        const hours = Math.floor(diff / (1000 * 60 * 60))
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
        return { text: `${hours}h ${minutes}m remaining`, color: hours < 6 ? '#f97316' : '#eab308' }
    }

    const cardStyle = {
        background: 'rgba(255,255,255,0.05)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '20px',
        padding: '24px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
    }

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)',
            position: 'relative'
        }}>
            <div style={{ position: 'fixed', top: '5%', left: '5%', width: '300px', height: '300px', background: 'rgba(59,130,246,0.06)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />
            <div style={{ position: 'fixed', bottom: '5%', right: '5%', width: '350px', height: '350px', background: 'rgba(99,102,241,0.06)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

            {/* Navbar */}
            <div style={{
                background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(20px)',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
                padding: '14px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                position: 'sticky', top: 0, zIndex: 100
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 16px rgba(59,130,246,0.4)' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <span style={{ color: 'white', fontWeight: '800', fontSize: '18px' }}>Encrova</span>
                </div>
                <button onClick={() => navigate('/dashboard')} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', padding: '8px 18px', color: '#94a3b8', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
                    ← Dashboard
                </button>
            </div>

            <div style={{ maxWidth: '860px', margin: '0 auto', padding: '36px 20px', position: 'relative', zIndex: 10 }}>

                <div style={{ marginBottom: '28px' }}>
                    <h1 style={{ color: 'white', fontSize: '24px', fontWeight: '800', margin: '0 0 6px 0' }}>History</h1>
                    <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>Permanent record of all your file activity</p>
                </div>

                {/* Tabs */}
                <div style={{
                    display: 'flex', gap: '8px', marginBottom: '24px',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '14px', padding: '6px',
                    width: 'fit-content'
                }}>
                    {[
                        { key: 'shared', label: '📤 Files I Shared' },
                        { key: 'downloaded', label: '📥 Files I Downloaded' }
                    ].map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            style={{
                                padding: '10px 20px', borderRadius: '10px', border: 'none',
                                background: activeTab === tab.key ? 'linear-gradient(135deg, #3b82f6, #6366f1)' : 'transparent',
                                color: activeTab === tab.key ? 'white' : '#64748b',
                                fontSize: '13px', fontWeight: '700', cursor: 'pointer',
                                boxShadow: activeTab === tab.key ? '0 4px 12px rgba(59,130,246,0.3)' : 'none',
                                transition: 'all 0.2s', whiteSpace: 'nowrap'
                            }}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px 0' }}>
                        <svg style={{ width: '32px', height: '32px', color: '#3b82f6', margin: '0 auto 12px', display: 'block', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        <p style={{ color: '#475569' }}>Loading history...</p>
                        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
                    </div>
                ) : (
                    <>
                        {/* Tab 1 — Files I Shared */}
                        {activeTab === 'shared' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                {shareHistory.length === 0 ? (
                                    <div style={{ ...cardStyle, textAlign: 'center', padding: '60px 20px' }}>
                                        <p style={{ fontSize: '36px', margin: '0 0 12px 0' }}>📤</p>
                                        <p style={{ color: '#475569', fontSize: '15px', margin: 0 }}>You have not shared any files yet</p>
                                    </div>
                                ) : shareHistory.map(file => {
                                    const expiry = getExpiryText(file.expiryDate)
                                    return (
                                        <div key={file.fileId} style={cardStyle}>
                                            {/* File Header */}
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                                <div>
                                                    <p style={{ color: 'white', fontWeight: '700', fontSize: '15px', margin: '0 0 6px 0' }}>
                                                        📄 {file.fileName}
                                                    </p>
                                                    <p style={{ color: '#475569', fontSize: '12px', margin: '0 0 4px 0' }}>
                                                        📅 Shared on {new Date(file.sharedOn).toLocaleDateString()}
                                                    </p>
                                                    {expiry && (
                                                        <p style={{ color: expiry.color, fontSize: '12px', fontWeight: '600', margin: '0 0 4px 0' }}>
                                                            ⏱ {expiry.text}
                                                        </p>
                                                    )}
                                                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                                                        <span style={{ background: 'rgba(148,163,184,0.1)', border: '1px solid rgba(148,163,184,0.2)', color: '#94a3b8', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600' }}>
                                                            ⬇ {file.downloadCount} downloads
                                                        </span>
                                                        {file.isOneTimeDownload && (
                                                            <span style={{ background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.25)', color: '#fb923c', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600' }}>
                                                                ⚠ One-time
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                <span style={{
                                                    padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', flexShrink: 0,
                                                    background: file.status === 'Active' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
                                                    color: file.status === 'Active' ? '#4ade80' : '#f87171',
                                                    border: file.status === 'Active' ? '1px solid rgba(34,197,94,0.3)' : '1px solid rgba(239,68,68,0.3)'
                                                }}>
                                                    {file.status === 'Active' ? '🟢 Active' : '🔴 Expired'}
                                                </span>
                                            </div>

                                            {/* Receivers */}
                                            <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: '16px' }}>
                                                <p style={{ color: '#64748b', fontSize: '12px', fontWeight: '600', letterSpacing: '0.5px', margin: '0 0 10px 0' }}>SHARED WITH</p>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                    {file.receivers.map(receiver => (
                                                        <div key={receiver.email} style={{
                                                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                                            background: 'rgba(255,255,255,0.03)',
                                                            border: '1px solid rgba(255,255,255,0.07)',
                                                            borderRadius: '12px', padding: '12px 16px'
                                                        }}>
                                                            <div>
                                                                <p style={{ color: '#e2e8f0', fontSize: '13px', fontWeight: '600', margin: '0 0 2px 0' }}>{receiver.email}</p>
                                                                <p style={{ color: '#475569', fontSize: '12px', margin: 0 }}>
                                                                    Downloaded {receiver.downloads} time{receiver.downloads !== 1 ? 's' : ''}
                                                                    {receiver.isRevoked && <span style={{ color: '#f87171', marginLeft: '8px' }}>• 🚫 Revoked</span>}
                                                                </p>
                                                            </div>
                                                            <span style={{
                                                                padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', flexShrink: 0,
                                                                background: receiver.isRevoked ? 'rgba(239,68,68,0.15)' : receiver.downloads > 0 ? 'rgba(59,130,246,0.15)' : 'rgba(100,116,139,0.15)',
                                                                color: receiver.isRevoked ? '#f87171' : receiver.downloads > 0 ? '#60a5fa' : '#64748b',
                                                                border: receiver.isRevoked ? '1px solid rgba(239,68,68,0.3)' : receiver.downloads > 0 ? '1px solid rgba(59,130,246,0.3)' : '1px solid rgba(100,116,139,0.2)'
                                                            }}>
                                                                {receiver.isRevoked ? 'Revoked' : receiver.downloads > 0 ? 'Downloaded' : 'Pending'}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}

                        {/* Tab 2 — Files I Downloaded */}
                        {activeTab === 'downloaded' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {downloadHistory.length === 0 ? (
                                    <div style={{ ...cardStyle, textAlign: 'center', padding: '60px 20px' }}>
                                        <p style={{ fontSize: '36px', margin: '0 0 12px 0' }}>📥</p>
                                        <p style={{ color: '#475569', fontSize: '15px', margin: 0 }}>You have not downloaded any files yet</p>
                                    </div>
                                ) : downloadHistory.map((log, index) => (
                                    <div key={index} style={{
                                        ...cardStyle,
                                        display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px'
                                    }}>
                                        <div>
                                            <p style={{ color: 'white', fontWeight: '700', fontSize: '14px', margin: '0 0 4px 0' }}>
                                                📄 {log.fileName}
                                            </p>
                                            <p style={{ color: '#475569', fontSize: '12px', margin: '0 0 2px 0' }}>
                                                Shared by <span style={{ color: '#94a3b8' }}>{log.ownerName}</span>
                                            </p>
                                            <p style={{ color: '#475569', fontSize: '12px', margin: 0 }}>
                                                {new Date(log.downloadedAt).toLocaleString()}
                                            </p>
                                        </div>
                                        <span style={{
                                            background: 'rgba(34,197,94,0.15)',
                                            border: '1px solid rgba(34,197,94,0.3)',
                                            color: '#4ade80', padding: '4px 12px',
                                            borderRadius: '20px', fontSize: '12px', fontWeight: '700', flexShrink: 0
                                        }}>
                                            ✓ Success
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}

export default History