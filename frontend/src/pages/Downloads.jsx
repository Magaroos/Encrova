import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'

const Downloads = () => {
    const [downloads, setDownloads] = useState([])
    const [loading, setLoading] = useState(true)
    const navigate = useNavigate()

    useEffect(() => { fetchDownloads() }, [])

    const fetchDownloads = async () => {
        try {
            const res = await axios.get('/files/downloadhistory')
            setDownloads(res.data.history)
        } catch (err) { console.log(err) }
        finally { setLoading(false) }
    }

    return (
        <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)', position: 'relative' }}>
            <div style={{ position: 'fixed', top: '5%', left: '5%', width: '300px', height: '300px', background: 'rgba(59,130,246,0.06)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />
            <div style={{ position: 'fixed', bottom: '5%', right: '5%', width: '350px', height: '350px', background: 'rgba(99,102,241,0.06)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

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

            <div style={{ maxWidth: '860px', margin: '0 auto', padding: '36px 20px', position: 'relative', zIndex: 10 }}>
                <div style={{ marginBottom: '28px' }}>
                    <h1 style={{ color: 'white', fontSize: '24px', fontWeight: '800', margin: '0 0 6px 0' }}>My Downloads</h1>
                    <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>Files you have downloaded from others</p>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px 0' }}>
                        <svg style={{ width: '32px', height: '32px', color: '#3b82f6', margin: '0 auto 12px', display: 'block', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        <p style={{ color: '#475569' }}>Loading downloads...</p>
                        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
                    </div>
                ) : downloads.length === 0 ? (
                    <div style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '60px 20px', textAlign: 'center' }}>
                        <p style={{ fontSize: '40px', margin: '0 0 12px 0' }}>📥</p>
                        <p style={{ color: '#475569', fontSize: '15px', margin: '0 0 20px 0' }}>You have not downloaded any files yet</p>
                        <button onClick={() => navigate('/shared')} style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)', border: 'none', borderRadius: '12px', padding: '12px 24px', color: 'white', fontSize: '14px', fontWeight: '700', cursor: 'pointer' }}>
                            Go to Shared With Me
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {downloads.map((log, index) => (
                            <div key={index} style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '18px', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                    <div style={{ width: '44px', height: '44px', flexShrink: 0, background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '20px', height: '20px', color: '#60a5fa' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p style={{ color: 'white', fontWeight: '700', fontSize: '14px', margin: '0 0 4px 0' }}>{log.fileName}</p>
                                        <p style={{ color: '#9aabc4', fontSize: '12px', margin: '0 0 2px 0' }}>
                                            Shared by <span style={{ color: '#94a3b8' }}>{log.ownerName}</span>
                                        </p>
                                        <p style={{ color: '#9aabc4', fontSize: '12px', margin: 0 }}>{new Date(log.downloadedAt).toLocaleString()}</p>
                                    </div>
                                </div>
                                <span style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', color: '#4ade80', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', flexShrink: 0 }}>
                                    ✓ Downloaded
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default Downloads
