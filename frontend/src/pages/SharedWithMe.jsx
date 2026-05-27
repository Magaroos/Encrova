import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'

const EyeIcon = ({ show }) => show ? (
    <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 4.411m0 0L21 21" />
    </svg>
) : (
    <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
)

const SharedWithMe = () => {
    const [files, setFiles] = useState([])
    const [groups, setGroups] = useState([])
    const [loading, setLoading] = useState(true)
    const [passwordInputs, setPasswordInputs] = useState({})
    const [downloading, setDownloading] = useState({})
    const [errors, setErrors] = useState({})
    const [showPasswords, setShowPasswords] = useState({})
    const [groupPasswords, setGroupPasswords] = useState({})
    const [groupDownloading, setGroupDownloading] = useState({})
    const [groupErrors, setGroupErrors] = useState({})
    const [showGroupPasswords, setShowGroupPasswords] = useState({})
    const [currentTime, setCurrentTime] = useState(new Date())
    const navigate = useNavigate()
    const { user } = useAuth()

    useEffect(() => {
        fetchSharedFiles()
        // Save current total as last seen
        const saveLastSeen = async () => {
            try {
                const [filesRes, groupsRes] = await Promise.all([
                    axios.get('/files/sharedwithme'),
                    axios.get('/files/groupssharedwithme')
                ])
                const total = filesRes.data.files.length + groupsRes.data.groups.length
                const key = `lastSeenCount_${user?._id || user?.email}`
                localStorage.setItem(key, total.toString())
            } catch (err) { console.log(err) }
        }
        saveLastSeen()
        const interval = setInterval(() => setCurrentTime(new Date()), 1000)
        return () => clearInterval(interval)
    }, [])

    const fetchSharedFiles = async () => {
        try {
            const [filesRes, groupsRes] = await Promise.all([
                axios.get('/files/sharedwithme'),
                axios.get('/files/groupssharedwithme')
            ])
            setFiles(filesRes.data.files)
            setGroups(groupsRes.data.groups)
        } catch (err) {
            console.log(err)
        } finally {
            setLoading(false)
        }
    }

    const getCountdown = (expiryDate) => {
        const diff = new Date(expiryDate) - currentTime
        if (diff <= 0) return { text: 'Expired', color: '#ef4444', expired: true }
        const hours = Math.floor(diff / (1000 * 60 * 60))
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
        const seconds = Math.floor((diff % (1000 * 60)) / 1000)
        const color = hours < 1 ? '#ef4444' : hours < 6 ? '#f97316' : '#eab308'
        return { text: `⏱ ${hours}h ${minutes}m ${seconds}s remaining`, color, expired: false }
    }

    const isExpired = (item) => item.expiryDate && new Date() > new Date(item.expiryDate)
    const isLimitReached = (item) => item.isOneTimeDownload && item.downloadCount >= 1
    const isBlocked = (item) => isExpired(item) || isLimitReached(item) || item.isRevoked

    const handleDownload = async (file) => {
        const password = passwordInputs[file._id]
        if (!password) return setErrors({ ...errors, [file._id]: 'Please enter the password' })
        setDownloading({ ...downloading, [file._id]: true })
        setErrors({ ...errors, [file._id]: '' })
        try {
            const res = await axios.post(`/files/download/${file._id}`, { password }, { responseType: 'blob' })
            const url = window.URL.createObjectURL(new Blob([res.data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', file.originalName)
            document.body.appendChild(link)
            link.click()
            link.remove()
            fetchSharedFiles()
        } catch (err) {
            const text = await err.response?.data?.text()
            const parsed = JSON.parse(text)
            setErrors({ ...errors, [file._id]: parsed?.message || 'Download failed' })
        } finally {
            setDownloading({ ...downloading, [file._id]: false })
        }
    }

    const handleGroupDownload = async (group) => {
        const password = groupPasswords[group._id]
        if (!password) return setGroupErrors({ ...groupErrors, [group._id]: 'Please enter the password' })
        setGroupDownloading({ ...groupDownloading, [group._id]: true })
        setGroupErrors({ ...groupErrors, [group._id]: '' })
        try {
            const res = await axios.post(`/files/downloadgroup/${group._id}`, { password })
            for (const file of res.data.files) {
                const binaryString = atob(file.buffer)
                const bytes = new Uint8Array(binaryString.length)
                for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i)
                const blob = new Blob([bytes])
                const url = window.URL.createObjectURL(blob)
                const link = document.createElement('a')
                link.href = url
                link.setAttribute('download', file.name)
                document.body.appendChild(link)
                link.click()
                link.remove()
                await new Promise(resolve => setTimeout(resolve, 500))
            }
            fetchSharedFiles()
        } catch (err) {
            const data = err.response?.data
            if (data instanceof Blob) {
                const text = await data.text()
                const parsed = JSON.parse(text)
                setGroupErrors({ ...groupErrors, [group._id]: parsed?.message || 'Download failed' })
            } else {
                setGroupErrors({ ...groupErrors, [group._id]: data?.message || 'Download failed' })
            }
        } finally {
            setGroupDownloading({ ...groupDownloading, [group._id]: false })
        }
    }

    const inputStyle = {
        flex: 1,
        background: 'rgba(255,255,255,0.07)',
        border: '1px solid rgba(255,255,255,0.15)',
        borderRadius: '10px',
        padding: '11px 42px 11px 14px',
        color: 'white', fontSize: '14px', outline: 'none'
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
                    <h1 style={{ color: 'white', fontSize: '24px', fontWeight: '800', margin: '0 0 6px 0' }}>Shared With Me</h1>
                    <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>Files and groups shared with your account</p>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px 0' }}>
                        <svg style={{ width: '32px', height: '32px', color: '#3b82f6', margin: '0 auto 12px', display: 'block', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        <p style={{ color: '#475569' }}>Loading shared files...</p>
                        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
                    </div>
                ) : files.length === 0 && groups.length === 0 ? (
                    <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '60px 20px', textAlign: 'center' }}>
                        <p style={{ fontSize: '40px', margin: '0 0 12px 0' }}>📭</p>
                        <p style={{ color: '#475569', fontSize: '16px', margin: 0 }}>No files shared with you yet</p>
                    </div>
                ) : (
                    <>
                        {/* Groups Section */}
                        {groups.length > 0 && (
                            <div style={{ marginBottom: '32px' }}>
                                <h2 style={{ color: '#94a3b8', fontSize: '13px', fontWeight: '700', letterSpacing: '1px', margin: '0 0 14px 0' }}>📦 FILE GROUPS</h2>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                    {groups.map(group => {
                                        const blocked = isBlocked(group)
                                        const expiry = group.expiryDate ? getCountdown(group.expiryDate) : null
                                        return (
                                            <div key={group._id} style={{
                                                background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)',
                                                border: blocked ? '1px solid rgba(239,68,68,0.2)' : '1px solid rgba(255,255,255,0.1)',
                                                borderRadius: '20px', padding: '24px',
                                                boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
                                            }}>
                                                {/* Group Header */}
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                                    <div>
                                                        <p style={{ color: 'white', fontWeight: '700', fontSize: '15px', margin: '0 0 4px 0' }}>
                                                            📦 Group of {group.files.length} files
                                                        </p>
                                                        <p style={{ color: '#9badc5', fontSize: '13px', margin: '0 0 2px 0' }}>By {group.owner?.name || 'Unknown'}</p>
                                                        <p style={{ color: '#9badc5', fontSize: '12px', margin: 0 }}>{new Date(group.createdAt).toLocaleDateString()}</p>
                                                    </div>
                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                                                        {expiry && (
                                                            <span style={{ color: expiry.color, fontSize: '12px', fontWeight: '600' }}>{expiry.text}</span>
                                                        )}
                                                        {group.isOneTimeDownload && group.downloadCount === 0 && (
                                                            <span style={{ background: 'rgba(249,115,22,0.15)', border: '1px solid rgba(249,115,22,0.3)', color: '#fb923c', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700' }}>⚠ One-time</span>
                                                        )}
                                                        {group.isOneTimeDownload && group.downloadCount >= 1 && (
                                                            <span style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700' }}>✓ Downloaded</span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* File List */}
                                                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '12px', marginBottom: '16px' }}>
                                                    {group.files.map((file, index) => (
                                                        <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 0', borderBottom: index < group.files.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                                                            <span style={{ fontSize: '14px' }}>📄</span>
                                                            <span style={{ color: '#94a3b8', fontSize: '13px' }}>{file.fileName}</span>
                                                        </div>
                                                    ))}
                                                </div>

                                                {groupErrors[group._id] && (
                                                    <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '10px 14px', borderRadius: '10px', marginBottom: '14px', fontSize: '13px' }}>
                                                        ⚠ {groupErrors[group._id]}
                                                    </div>
                                                )}

                                                {blocked ? (
                                                    <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '12px', padding: '14px', textAlign: 'center', color: '#64748b', fontSize: '14px' }}>
                                                        🚫 This group is no longer accessible
                                                    </div>
                                                ) : (
                                                    <div style={{ display: 'flex', gap: '10px' }}>
                                                        <div style={{ flex: 1, position: 'relative' }}>
                                                            <input
                                                                type={showGroupPasswords[group._id] ? 'text' : 'password'}
                                                                placeholder="Enter group password"
                                                                value={groupPasswords[group._id] || ''}
                                                                onChange={e => setGroupPasswords({ ...groupPasswords, [group._id]: e.target.value })}
                                                                style={inputStyle}
                                                                onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.5)'}
                                                                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                                                            />
                                                            <button type="button" onClick={() => setShowGroupPasswords({ ...showGroupPasswords, [group._id]: !showGroupPasswords[group._id] })} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex' }}>
                                                                <EyeIcon show={showGroupPasswords[group._id]} />
                                                            </button>
                                                        </div>
                                                        <button
                                                            onClick={() => handleGroupDownload(group)}
                                                            disabled={groupDownloading[group._id]}
                                                            style={{
                                                                background: groupDownloading[group._id] ? 'rgba(99,102,241,0.3)' : 'linear-gradient(135deg, #3b82f6, #6366f1)',
                                                                border: 'none', borderRadius: '10px', padding: '11px 20px',
                                                                color: 'white', fontSize: '13px', fontWeight: '700',
                                                                cursor: groupDownloading[group._id] ? 'not-allowed' : 'pointer',
                                                                whiteSpace: 'nowrap',
                                                                boxShadow: groupDownloading[group._id] ? 'none' : '0 4px 12px rgba(59,130,246,0.3)'
                                                            }}
                                                        >
                                                            {groupDownloading[group._id] ? '⏳ Downloading...' : '⬇ Download All'}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Individual Files Section */}
                        {files.length > 0 && (
                            <div>
                                <h2 style={{ color: '#94a3b8', fontSize: '13px', fontWeight: '700', letterSpacing: '1px', margin: '0 0 14px 0' }}>📄 INDIVIDUAL FILES</h2>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                    {files.map(file => {
                                        const blocked = isBlocked(file)
                                        const expiry = file.expiryDate ? getCountdown(file.expiryDate) : null
                                        return (
                                            <div key={file._id} style={{
                                                background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)',
                                                border: blocked ? '1px solid rgba(239,68,68,0.2)' : '1px solid rgba(255,255,255,0.1)',
                                                borderRadius: '20px', padding: '24px',
                                                boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
                                            }}>
                                                {/* File Header */}
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                                    <div>
                                                        <p style={{ color: 'white', fontWeight: '700', fontSize: '15px', margin: '0 0 4px 0' }}>📄 {file.originalName}</p>
                                                        <p style={{ color: '#9badc5', fontSize: '13px', margin: '0 0 2px 0' }}>By {file.owner?.name || 'Unknown'}</p>
                                                        <p style={{ color: '#9badc5', fontSize: '12px', margin: 0 }}>{new Date(file.updatedAt).toLocaleDateString()}</p>
                                                    </div>
                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                                                        {expiry && (
                                                            <span style={{ color: expiry.color, fontSize: '12px', fontWeight: '600' }}>{expiry.text}</span>
                                                        )}
                                                        {file.isOneTimeDownload && !isLimitReached(file) && (
                                                            <span style={{ background: 'rgba(249,115,22,0.15)', border: '1px solid rgba(249,115,22,0.3)', color: '#fb923c', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700' }}>⚠ One-time</span>
                                                        )}
                                                        {isLimitReached(file) && (
                                                            <span style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700' }}>✓ Downloaded</span>
                                                        )}
                                                    </div>
                                                </div>

                                                {errors[file._id] && (
                                                    <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '10px 14px', borderRadius: '10px', marginBottom: '14px', fontSize: '13px' }}>
                                                        ⚠ {errors[file._id]}
                                                    </div>
                                                )}

                                                {blocked ? (
                                                    <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '12px', padding: '14px', textAlign: 'center', color: '#64748b', fontSize: '14px' }}>
                                                        🚫 This file is no longer accessible
                                                    </div>
                                                ) : (
                                                    <div style={{ display: 'flex', gap: '10px' }}>
                                                        <div style={{ flex: 1, position: 'relative' }}>
                                                            <input
                                                                type={showPasswords[file._id] ? 'text' : 'password'}
                                                                placeholder="Enter file password"
                                                                value={passwordInputs[file._id] || ''}
                                                                onChange={e => setPasswordInputs({ ...passwordInputs, [file._id]: e.target.value })}
                                                                style={inputStyle}
                                                                onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.5)'}
                                                                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                                                            />
                                                            <button type="button" onClick={() => setShowPasswords({ ...showPasswords, [file._id]: !showPasswords[file._id] })} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex' }}>
                                                                <EyeIcon show={showPasswords[file._id]} />
                                                            </button>
                                                        </div>
                                                        <button
                                                            onClick={() => handleDownload(file)}
                                                            disabled={downloading[file._id]}
                                                            style={{
                                                                background: downloading[file._id] ? 'rgba(99,102,241,0.3)' : 'linear-gradient(135deg, #3b82f6, #6366f1)',
                                                                border: 'none', borderRadius: '10px', padding: '11px 20px',
                                                                color: 'white', fontSize: '13px', fontWeight: '700',
                                                                cursor: downloading[file._id] ? 'not-allowed' : 'pointer',
                                                                whiteSpace: 'nowrap',
                                                                boxShadow: downloading[file._id] ? 'none' : '0 4px 12px rgba(59,130,246,0.3)'
                                                            }}
                                                        >
                                                            {downloading[file._id] ? '⏳ Downloading...' : '⬇ Download'}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}

export default SharedWithMe