import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'

const Dashboard = () => {
    const [files, setFiles] = useState([])
    const [groups, setGroups] = useState([])
    const [expandedGroups, setExpandedGroups] = useState({})
    const [loading, setLoading] = useState(true)
    const [sharedCount, setSharedCount] = useState(0)
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('all')
    const [currentTime, setCurrentTime] = useState(new Date())
    const [showMenu, setShowMenu] = useState(false)
    const [copiedId, setCopiedId] = useState(null)
    const [stats, setStats] = useState({
        totalFiles: 0,
        totalDownloads: 0,
        filesShared: 0,
        expiringSoon: 0
    })
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const menuRef = useRef(null)

    useEffect(() => {
        fetchFiles()
        fetchGroups()
        fetchSharedCount()
        fetchStats()
        const interval = setInterval(() => {
            setCurrentTime(new Date())
            fetchFiles()
            fetchGroups()
            fetchSharedCount()
            fetchStats()
        }, 60000)
        return () => clearInterval(interval)
    }, [user])

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setShowMenu(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const fetchFiles = async () => {
        try {
            const res = await axios.get('/files/myfiles')
            setFiles(res.data.files)
        } catch (err) {
            console.log(err)
        } finally {
            setLoading(false)
        }
    }

    const fetchGroups = async () => {
        try {
            const res = await axios.get('/files/mygroups')
            setGroups(res.data.groups)
        } catch (err) {
            console.log(err)
        }
    }

    const fetchSharedCount = async () => {
        try {
            const [filesRes, groupsRes] = await Promise.all([
                axios.get('/files/sharedwithme'),
                axios.get('/files/groupssharedwithme')
            ])
            const totalCount = filesRes.data.files.length + groupsRes.data.groups.length
            const key = `lastSeenCount_${user?._id || user?.email}`
            const lastSeen = parseInt(localStorage.getItem(key) || '0')
            const newCount = Math.max(0, totalCount - lastSeen)
            setSharedCount(newCount)
        } catch (err) { console.log(err) }
    }
    const fetchStats = async () => {
        try {
            const res = await axios.get('/files/stats')
            setStats(res.data)
        } catch (err) {
            console.log(err)
        }
    }

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    const handleDelete = async (fileId) => {
        if (!window.confirm('Are you sure you want to delete this file?')) return
        try {
            await axios.delete(`/files/${fileId}`)
            setFiles(files.filter(f => f._id !== fileId))
            fetchStats()
        } catch (err) {
            alert('Delete failed')
        }
    }

    const handleCopyLink = (fileId) => {
        navigator.clipboard.writeText(`${window.location.origin}/access/${fileId}`)
        setCopiedId(fileId)
        setTimeout(() => setCopiedId(null), 2000)
    }

    const toggleGroup = (groupId) => {
        setExpandedGroups(prev => ({ ...prev, [groupId]: !prev[groupId] }))
    }

    // File IDs that belong to a group — exclude from individual list
    const groupedFileIds = new Set(
        groups.flatMap(g => g.files.map(f => f.fileId?.toString()))
    )

    // Individual files — not in any group
    const individualFiles = files.filter(f => !groupedFileIds.has(f._id?.toString()))

    const filteredFiles = individualFiles.filter(file => {
        const matchesSearch = file.originalName.toLowerCase().includes(search.toLowerCase())
        if (!matchesSearch) return false
        if (filter === 'shared') return file.hasShareRecord === true || (file.sharedWith?.length > 0)
        if (filter === 'notshared') return !file.hasShareRecord && !(file.sharedWith?.length > 0)
        if (filter === 'expiring') {
            if (!file.expiryDate) return false
            const diff = new Date(file.expiryDate) - new Date()
            return diff > 0 && diff < 24 * 60 * 60 * 1000
        }
        if (filter === 'expired') {
            if (!file.expiryDate) return false
            return new Date() > new Date(file.expiryDate)
        }
        return true
    })

    const getExpiryInfo = (expiryDate) => {
        const diff = new Date(expiryDate) - currentTime
        if (diff <= 0) return { text: 'Expired', color: '#ef4444' }
        const hours = Math.floor(diff / (1000 * 60 * 60))
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
        const color = hours < 1 ? '#ef4444' : hours < 6 ? '#f97316' : '#eab308'
        return { text: `⏱ ${hours}h ${minutes}m remaining`, color }
    }

    const statCards = [
        { label: 'Total Files', value: stats.totalFiles, icon: '📁', color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', border: 'rgba(59,130,246,0.25)', filterKey: 'all', sub: 'Click to show all' },
        { label: 'Total Downloads', value: stats.totalDownloads, icon: '⬇', color: '#22c55e', bg: 'rgba(34,197,94,0.12)', border: 'rgba(34,197,94,0.25)', filterKey: 'all', sub: 'All time' },
        { label: 'Files Shared', value: stats.filesShared, icon: '🔗', color: '#a855f7', bg: 'rgba(168,85,247,0.12)', border: 'rgba(168,85,247,0.25)', filterKey: 'shared', sub: 'Click to filter' },
        { label: 'Expiring Soon', value: stats.expiringSoon, icon: '⏱', color: '#f97316', bg: 'rgba(249,115,22,0.12)', border: 'rgba(249,115,22,0.25)', filterKey: 'expiring', sub: 'Click to filter' },
    ]

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)',
            position: 'relative'
        }}>
            {/* Background blobs */}
            <div style={{ position: 'fixed', top: '5%', left: '5%', width: '350px', height: '350px', background: 'rgba(59,130,246,0.06)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none', zIndex: 0 }} />
            <div style={{ position: 'fixed', bottom: '10%', right: '5%', width: '450px', height: '450px', background: 'rgba(99,102,241,0.06)', borderRadius: '50%', filter: 'blur(100px)', pointerEvents: 'none', zIndex: 0 }} />

            {/* Navbar */}
            <div style={{
                background: 'rgba(255,255,255,0.04)',
                backdropFilter: 'blur(20px)',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
                padding: '14px 28px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                position: 'sticky',
                top: 0,
                zIndex: 100
            }}>
                {/* Logo */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                        width: '36px', height: '36px',
                        background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                        borderRadius: '10px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 0 16px rgba(59,130,246,0.4)'
                    }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <span style={{ color: 'white', fontWeight: '800', fontSize: '18px' }}>Encrova</span>
                </div>

                {/* Nav Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ color: '#64748b', fontSize: '14px', marginRight: '4px' }}>
                        Hello, <span style={{ color: '#94a3b8', fontWeight: '600' }}>{user?.name}</span>
                    </span>

                    <button onClick={() => navigate('/upload')} style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)', border: 'none', borderRadius: '10px', padding: '8px 16px', color: 'white', fontSize: '13px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 4px 12px rgba(59,130,246,0.35)' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '15px', height: '15px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        Upload
                    </button>

                    <button onClick={() => navigate('/shared')} style={{ position: 'relative', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', padding: '8px 16px', color: '#e2e8f0', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '15px', height: '15px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                        Shared With Me
                        {sharedCount > 0 && (
                            <span style={{ position: 'absolute', top: '-6px', right: '-6px', background: '#ef4444', color: 'white', fontSize: '11px', fontWeight: '800', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {sharedCount}
                            </span>
                        )}
                    </button>

                    {user?.role === 'admin' && (
                        <button onClick={() => navigate('/admin')} style={{ background: 'rgba(234,179,8,0.15)', border: '1px solid rgba(234,179,8,0.3)', borderRadius: '10px', padding: '8px 16px', color: '#fbbf24', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                            ⭐ Admin
                        </button>
                    )}

                    <button onClick={() => navigate('/profile')} style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '800', fontSize: '14px', border: 'none', cursor: 'pointer', boxShadow: '0 0 12px rgba(59,130,246,0.4)' }}>
                        {user?.name?.charAt(0).toUpperCase()}
                    </button>

                    <div style={{ position: 'relative' }} ref={menuRef}>
                        <button onClick={() => setShowMenu(!showMenu)} style={{ width: '36px', height: '36px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#94a3b8' }}>
                            <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px' }} viewBox="0 0 24 24" fill="currentColor">
                                <circle cx="12" cy="5" r="1.5" />
                                <circle cx="12" cy="12" r="1.5" />
                                <circle cx="12" cy="19" r="1.5" />
                            </svg>
                        </button>

                        {showMenu && (
                            <div style={{ position: 'absolute', right: 0, top: '44px', background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '16px', width: '180px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', overflow: 'hidden', zIndex: 200 }}>
                                {[
                                    { label: 'History', icon: '🕓', path: '/history' },
                                    { label: 'Downloads', icon: '⬇', path: '/downloads' },
                                ].map((item, i) => (
                                    <button key={i} onClick={() => { navigate(item.path); setShowMenu(false) }} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', background: 'none', border: 'none', color: '#cbd5e1', fontSize: '14px', cursor: 'pointer', textAlign: 'left' }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'none'}>
                                        <span>{item.icon}</span> {item.label}
                                    </button>
                                ))}
                                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', margin: '4px 0' }} />
                                <button onClick={() => { handleLogout(); setShowMenu(false) }} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', background: 'none', border: 'none', color: '#f87171', fontSize: '14px', cursor: 'pointer', textAlign: 'left' }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
                                    onMouseLeave={e => e.currentTarget.style.background = 'none'}>
                                    <span>🚪</span> Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '36px 24px', position: 'relative', zIndex: 10 }}>

                {/* Page Header */}
                <div style={{ marginBottom: '28px' }}>
                    <h1 style={{ color: 'white', fontSize: '26px', fontWeight: '800', margin: 0 }}>My Dashboard</h1>
                    <p style={{ color: '#475569', fontSize: '14px', marginTop: '6px' }}>Manage and share your encrypted files</p>
                </div>

                {/* Stats Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '28px' }}>
                    {statCards.map((s, i) => (
                        <div key={i} onClick={() => setFilter(s.filterKey)}
                            style={{ background: filter === s.filterKey && (s.filterKey !== 'all' || i === 0) ? s.bg : 'rgba(255,255,255,0.04)', border: `1px solid ${filter === s.filterKey && (s.filterKey !== 'all' || i === 0) ? s.border : 'rgba(255,255,255,0.08)'}`, borderRadius: '18px', padding: '22px', cursor: 'pointer', transition: 'all 0.2s', backdropFilter: 'blur(10px)' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                            <p style={{ color: '#64748b', fontSize: '12px', fontWeight: '600', margin: '0 0 8px 0', letterSpacing: '0.5px' }}>{s.label.toUpperCase()}</p>
                            <p style={{ fontSize: '32px', fontWeight: '800', color: s.color, margin: '0 0 6px 0', lineHeight: 1 }}>{s.value}</p>
                            <p style={{ color: '#334155', fontSize: '11px', margin: 0 }}>{s.icon} {s.sub}</p>
                        </div>
                    ))}
                </div>

                {/* Search + Filter */}
                <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                    <div style={{ flex: 1, position: 'relative' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: '#475569' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input type="text" placeholder="Search files..." value={search} onChange={e => setSearch(e.target.value)}
                            style={{ width: '100%', boxSizing: 'border-box', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '12px 16px 12px 40px', color: 'white', fontSize: '14px', outline: 'none' }}
                            onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.5)'}
                            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
                    </div>
                    <select value={filter} onChange={e => setFilter(e.target.value)}
                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '12px 16px', color: '#cbd5e1', fontSize: '14px', outline: 'none', cursor: 'pointer' }}>
                        <option value="all" style={{ background: '#1e293b' }}>All Files</option>
                        <option value="shared" style={{ background: '#1e293b' }}>Shared</option>
                        <option value="notshared" style={{ background: '#1e293b' }}>Not Shared</option>
                        <option value="expiring" style={{ background: '#1e293b' }}>Expiring Soon</option>
                        <option value="expired" style={{ background: '#1e293b' }}>Expired</option>
                    </select>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px 0' }}>
                        <svg style={{ width: '32px', height: '32px', color: '#3b82f6', margin: '0 auto 12px', display: 'block', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        <p style={{ color: '#475569', fontSize: '14px' }}>Loading your files...</p>
                        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

                        {/* ── SHARED GROUPS SECTION ── */}
                        {groups.length > 0 && (
                            <>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                    <h2 style={{ color: 'white', fontSize: '18px', fontWeight: '700', margin: 0 }}>📦 Shared Groups</h2>
                                    <span style={{ color: '#475569', fontSize: '13px' }}>{groups.length} group{groups.length !== 1 ? 's' : ''}</span>
                                </div>

                                {groups.map(group => (
                                    <div key={group._id} style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${group.isRevoked ? 'rgba(239,68,68,0.25)' : 'rgba(99,102,241,0.25)'}`, borderRadius: '18px', overflow: 'hidden', backdropFilter: 'blur(10px)', marginBottom: '4px' }}>

                                        {/* Group Header Row */}
                                        <div style={{ padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                {/* Expand Button */}
                                                <button onClick={() => toggleGroup(group._id)} style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '8px', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#a5b4fc', fontSize: '11px', flexShrink: 0 }}>
                                                    {expandedGroups[group._id] ? '▲' : '▼'}
                                                </button>
                                                <div>
                                                    <p style={{ color: 'white', fontWeight: '700', fontSize: '15px', margin: '0 0 2px 0' }}>
                                                        📦 Group of {group.files.length} file{group.files.length !== 1 ? 's' : ''}
                                                    </p>
                                                    <p style={{ color: '#475569', fontSize: '12px', margin: 0 }}>
                                                        → <span style={{ color: '#94a3b8' }}>{group.sharedWith}</span>
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Group Actions */}
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                {group.isRevoked ? (
                                                    <span style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '4px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '700' }}>
                                                        🚫 Revoked
                                                    </span>
                                                ) : (
                                                    <ActionBtn onClick={() => navigate(`/revoke/${group._id}?type=group`)} color="#f87171" bg="rgba(239,68,68,0.12)" border="rgba(239,68,68,0.3)">
                                                        🚫 Revoke Group
                                                    </ActionBtn>
                                                )}
                                            </div>
                                        </div>

                                        {/* Expanded File List */}
                                        {expandedGroups[group._id] && (
                                            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '12px 24px 16px' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                    {group.files.map(fileRef => {
                                                        const matchedFile = files.find(f => f._id?.toString() === fileRef.fileId?.toString())
                                                        return (
                                                            <div key={fileRef.fileId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '12px 16px' }}>
                                                                <p style={{ color: '#e2e8f0', fontSize: '13px', fontWeight: '600', margin: 0, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                                    📄 {fileRef.fileName}
                                                                </p>
                                                                <div style={{ display: 'flex', gap: '6px', flexShrink: 0, marginLeft: '12px' }}>
                                                                    <ActionBtn onClick={() => handleCopyLink(fileRef.fileId)} color="#22c55e" bg="rgba(34,197,94,0.12)" border="rgba(34,197,94,0.3)">
                                                                        {copiedId === fileRef.fileId ? '✓' : '🔗 Link'}
                                                                    </ActionBtn>
                                                                    <ActionBtn onClick={() => navigate(`/share/${fileRef.fileId}`)} color="#60a5fa" bg="rgba(59,130,246,0.12)" border="rgba(59,130,246,0.3)">
                                                                        📤 Share
                                                                    </ActionBtn>
                                                                    <ActionBtn onClick={() => navigate(`/logs/${fileRef.fileId}`)} color="#94a3b8" bg="rgba(148,163,184,0.1)" border="rgba(148,163,184,0.2)">
                                                                        📋 Logs
                                                                    </ActionBtn>
                                                                    {!group.isRevoked && (
                                                                        <ActionBtn onClick={() => navigate(`/revoke/${group._id}?type=filefromgroup&fileId=${fileRef.fileId}&fileName=${encodeURIComponent(fileRef.fileName)}`)} color="#fb923c" bg="rgba(249,115,22,0.12)" border="rgba(249,115,22,0.3)">
                                                                            🚫 Revoke
                                                                        </ActionBtn>
                                                                    )}
                                                                    {matchedFile && (
                                                                        <ActionBtn onClick={() => handleDelete(fileRef.fileId)} color="#f87171" bg="rgba(239,68,68,0.12)" border="rgba(239,68,68,0.3)">
                                                                            🗑 Delete
                                                                        </ActionBtn>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )
                                                    })}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {/* Divider between groups and individual files */}
                                {filteredFiles.length > 0 && (
                                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', margin: '8px 0' }} />
                                )}
                            </>
                        )}

                        {/* ── INDIVIDUAL FILES SECTION ── */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h2 style={{ color: 'white', fontSize: '18px', fontWeight: '700', margin: 0 }}>My Files</h2>
                            {filteredFiles.length > 0 && (
                                <span style={{ color: '#475569', fontSize: '13px' }}>{filteredFiles.length} file{filteredFiles.length !== 1 ? 's' : ''}</span>
                            )}
                        </div>

                        {filteredFiles.length === 0 ? (
                            <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '60px 20px', textAlign: 'center' }}>
                                <p style={{ fontSize: '40px', margin: '0 0 12px 0' }}>📂</p>
                                <p style={{ color: '#475569', fontSize: '16px', margin: '0 0 20px 0' }}>
                                    {files.length === 0 ? 'No files uploaded yet' : 'No files match your search'}
                                </p>
                                {files.length === 0 && (
                                    <button onClick={() => navigate('/upload')} style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)', border: 'none', borderRadius: '12px', padding: '12px 28px', color: 'white', fontSize: '14px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 15px rgba(59,130,246,0.35)' }}>
                                        Upload Your First File
                                    </button>
                                )}
                            </div>
                        ) : (
                            filteredFiles.map(file => {
                                const expiry = file.expiryDate ? getExpiryInfo(file.expiryDate) : null
                                const isExpired = expiry && expiry.text === 'Expired'

                                return (
                                    <div key={file._id} style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${isExpired ? 'rgba(239,68,68,0.2)' : 'rgba(255,255,255,0.08)'}`, borderRadius: '18px', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', backdropFilter: 'blur(10px)', transition: 'border 0.2s' }}>
                                        {/* File Info */}
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                                                <span style={{ fontSize: '20px' }}>📄</span>
                                                <p style={{ color: 'white', fontWeight: '700', fontSize: '15px', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {file.originalName}
                                                </p>
                                                {file.isOneTimeDownload && (
                                                    <span style={{ padding: '2px 8px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', background: file.downloadCount >= 1 ? 'rgba(239,68,68,0.15)' : 'rgba(249,115,22,0.15)', color: file.downloadCount >= 1 ? '#f87171' : '#fb923c', border: file.downloadCount >= 1 ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(249,115,22,0.3)', flexShrink: 0 }}>
                                                        {file.downloadCount >= 1 ? '✓ Downloaded' : '⚠ One-time'}
                                                    </span>
                                                )}
                                                {file.sharedWith?.length > 0 && (
                                                    <span style={{ padding: '2px 8px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', background: 'rgba(168,85,247,0.15)', color: '#c084fc', border: '1px solid rgba(168,85,247,0.3)', flexShrink: 0 }}>
                                                        🔗 Shared
                                                    </span>
                                                )}
                                            </div>
                                            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                                                <span style={{ color: '#475569', fontSize: '12px' }}>📅 {new Date(file.createdAt).toLocaleDateString()}</span>
                                                <span style={{ color: '#475569', fontSize: '12px' }}>⬇ {file.downloadCount} downloads</span>
                                                {expiry && <span style={{ color: expiry.color, fontSize: '12px', fontWeight: '600' }}>{expiry.text}</span>}
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div style={{ display: 'flex', gap: '8px', flexShrink: 0, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                                            <ActionBtn onClick={() => handleCopyLink(file._id)} color="#22c55e" bg="rgba(34,197,94,0.12)" border="rgba(34,197,94,0.3)">
                                                {copiedId === file._id ? '✓ Copied' : '🔗 Copy Link'}
                                            </ActionBtn>
                                            <ActionBtn onClick={() => navigate(`/share/${file._id}`)} color="#60a5fa" bg="rgba(59,130,246,0.12)" border="rgba(59,130,246,0.3)">
                                                📤 Share
                                            </ActionBtn>
                                            <ActionBtn onClick={() => navigate(`/logs/${file._id}`)} color="#94a3b8" bg="rgba(148,163,184,0.1)" border="rgba(148,163,184,0.2)">
                                                📋 Logs
                                            </ActionBtn>
                                            {file.sharedWith?.length > 0 && (
                                                <ActionBtn onClick={() => navigate(`/revoke/${file._id}?type=file`)} color="#fb923c" bg="rgba(249,115,22,0.12)" border="rgba(249,115,22,0.3)">
                                                    🚫 Revoke
                                                </ActionBtn>
                                            )}
                                            <ActionBtn onClick={() => handleDelete(file._id)} color="#f87171" bg="rgba(239,68,68,0.12)" border="rgba(239,68,68,0.3)">
                                                🗑 Delete
                                            </ActionBtn>
                                        </div>
                                    </div>
                                )
                            })
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

const ActionBtn = ({ onClick, color, bg, border, children }) => (
    <button onClick={onClick}
        style={{ background: bg, border: `1px solid ${border}`, borderRadius: '10px', padding: '7px 13px', color: color, fontSize: '12px', fontWeight: '700', cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.15s' }}
        onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
        onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
        {children}
    </button>
)

export default Dashboard