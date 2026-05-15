import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import axios from '../api/axios'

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

const expiryOptions = [
    { value: 1, label: '⏱ 1 Hour' },
    { value: 24, label: '🕐 24 Hours' },
    { value: 168, label: '📅 7 Days' },
    { value: 0, label: '♾ No Expiry' },
]

const inputStyle = {
    width: '100%',
    boxSizing: 'border-box',
    background: 'rgba(255,255,255,0.07)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '12px',
    padding: '12px 16px',
    color: 'white',
    fontSize: '14px',
    outline: 'none',
    transition: 'border 0.2s'
}

const labelStyle = {
    color: '#94a3b8',
    fontSize: '11px',
    fontWeight: '600',
    display: 'block',
    marginBottom: '7px',
    letterSpacing: '0.5px'
}

const ShareMulti = () => {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const ids = searchParams.get('ids')?.split(',') || []
    const names = searchParams.get('names') ? decodeURIComponent(searchParams.get('names')).split('||') : []
    const files = ids.map((id, i) => ({ id, name: names[i] || 'Unknown' }))

    const [mode, setMode] = useState('together')
    const [sharedFiles, setSharedFiles] = useState({})

    // Together mode
    const [selected, setSelected] = useState(ids.reduce((acc, id) => ({ ...acc, [id]: true }), {}))
    const [togetherForm, setTogetherForm] = useState({ receiverEmail: '', password: '', expiryHours: 24, isOneTimeDownload: false })
    const [togetherLoading, setTogetherLoading] = useState(false)
    const [togetherSuccess, setTogetherSuccess] = useState('')
    const [togetherError, setTogetherError] = useState('')
    const [showTogetherPw, setShowTogetherPw] = useState(false)

    // Separate mode
    const [separateForms, setSeparateForms] = useState(
        ids.reduce((acc, id) => ({
            ...acc,
            [id]: { receiverEmail: '', password: '', expiryHours: 24, isOneTimeDownload: false, showPassword: false }
        }), {})
    )
    const [separateLoading, setSeparateLoading] = useState({})
    const [separateSuccess, setSeparateSuccess] = useState({})
    const [separateError, setSeparateError] = useState({})

    // ✅ AI Password Strength — Together mode
    const [togetherStrength, setTogetherStrength] = useState(null)
    const [togetherStrengthLoading, setTogetherStrengthLoading] = useState(false)
    const togetherDebounce = useRef(null)

    // ✅ AI Password Strength — Separate mode (one per file)
    const [separateStrength, setSeparateStrength] = useState({})
    const [separateStrengthLoading, setSeparateStrengthLoading] = useState({})
    const separateDebounce = useRef({})

    // Together mode password → AI check
    useEffect(() => {
        if (!togetherForm.password || togetherForm.password.length < 4) {
            setTogetherStrength(null)
            return
        }
        clearTimeout(togetherDebounce.current)
        togetherDebounce.current = setTimeout(async () => {
            setTogetherStrengthLoading(true)
            try {
                const res = await axios.post('/ai/passwordstrength', { password: togetherForm.password })
                setTogetherStrength(res.data)
            } catch (err) { setTogetherStrength(null) }
            finally { setTogetherStrengthLoading(false) }
        }, 600)
        return () => clearTimeout(togetherDebounce.current)
    }, [togetherForm.password])

    // AI strength helper
    const getSegments = (result) => {
        if (!result) return 0
        if (result.strength === 'WEAK') return 1
        if (result.strength === 'MEDIUM') return 2
        return 3
    }

    // Per-file password strength checker
    const checkSeparatePassword = (fileId, password) => {
        if (!password || password.length < 4) {
            setSeparateStrength(prev => ({ ...prev, [fileId]: null }))
            return
        }
        clearTimeout(separateDebounce.current[fileId])
        separateDebounce.current[fileId] = setTimeout(async () => {
            setSeparateStrengthLoading(prev => ({ ...prev, [fileId]: true }))
            try {
                const res = await axios.post('/ai/passwordstrength', { password })
                setSeparateStrength(prev => ({ ...prev, [fileId]: res.data }))
            } catch (err) { setSeparateStrength(prev => ({ ...prev, [fileId]: null })) }
            finally { setSeparateStrengthLoading(prev => ({ ...prev, [fileId]: false })) }
        }, 600)
    }

    const handleShareTogether = async (e) => {
        e.preventDefault()
        setTogetherLoading(true)
        setTogetherError('')
        setTogetherSuccess('')
        const selectedIds = ids.filter(id => selected[id])
        if (selectedIds.length === 0) {
            setTogetherError('Please select at least one file')
            setTogetherLoading(false)
            return
        }
        try {
            await axios.post('/files/sharegroup', {
                fileIds: selectedIds,
                receiverEmail: togetherForm.receiverEmail,
                password: togetherForm.password,
                expiryHours: parseInt(togetherForm.expiryHours),
                isOneTimeDownload: togetherForm.isOneTimeDownload
            })
            selectedIds.forEach(id => setSharedFiles(prev => ({ ...prev, [id]: true })))
            setTogetherSuccess(`${selectedIds.length} file${selectedIds.length > 1 ? 's' : ''} shared as a group!`)
            setTimeout(() => navigate('/dashboard'), 2000)
        } catch (err) {
            setTogetherError(err.response?.data?.message || 'Share failed')
        } finally {
            setTogetherLoading(false)
        }
    }

    const handleShareSeparate = async (fileId) => {
        const form = separateForms[fileId]
        setSeparateLoading(prev => ({ ...prev, [fileId]: true }))
        setSeparateError(prev => ({ ...prev, [fileId]: '' }))
        try {
            await axios.post('/files/share', {
                fileId,
                receiverEmail: form.receiverEmail,
                password: form.password,
                expiryHours: parseInt(form.expiryHours),
                isOneTimeDownload: form.isOneTimeDownload
            })
            setSeparateSuccess(prev => ({ ...prev, [fileId]: true }))
            setSharedFiles(prev => ({ ...prev, [fileId]: true }))
        } catch (err) {
            setSeparateError(prev => ({ ...prev, [fileId]: err.response?.data?.message || 'Share failed' }))
        } finally {
            setSeparateLoading(prev => ({ ...prev, [fileId]: false }))
        }
    }

    const allShared = ids.every(id => sharedFiles[id])


    // Reusable AI strength display
    const StrengthBox = ({ result, loading }) => {
        if (!loading && !result) return null
        return (
            <div style={{ marginBottom: '16px', padding: '12px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
                {loading ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '12px' }}>
                        <svg style={{ width: '13px', height: '13px', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        AI is analysing your password...
                    </div>
                ) : result && (
                    <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '600', letterSpacing: '0.5px' }}>🤖 AI STRENGTH</span>
                            <span style={{ fontSize: '12px', fontWeight: '800', color: result.color, letterSpacing: '1px' }}>{result.strength}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
                            {[1,2,3].map(seg => (
                                <div key={seg} style={{ flex: 1, height: '4px', borderRadius: '99px', background: getSegments(result) >= seg ? result.color : 'rgba(255,255,255,0.1)', transition: 'background 0.4s' }} />
                            ))}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: result.tip ? '8px' : '0' }}>
                            <span style={{ fontSize: '11px', color: '#475569' }}>Score: {result.score}/10</span>
                            <div style={{ display: 'flex', gap: '2px' }}>
                                {[...Array(10)].map((_, i) => (
                                    <div key={i} style={{ width: '12px', height: '3px', borderRadius: '2px', background: i < result.score ? result.color : 'rgba(255,255,255,0.08)', transition: 'background 0.3s' }} />
                                ))}
                            </div>
                        </div>
                        {result.tip && (
                            <div style={{ marginTop: '8px', padding: '7px 10px', background: result.color + '15', borderRadius: '8px', borderLeft: '3px solid ' + result.color, fontSize: '11px', color: '#94a3b8' }}>
                                💡 {result.tip}
                            </div>
                        )}
                    </>
                )}
            </div>
        )
    }

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)',
            position: 'relative'
        }}>
            <div style={{ position: 'fixed', top: '5%', left: '5%', width: '300px', height: '300px', background: 'rgba(59,130,246,0.07)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />
            <div style={{ position: 'fixed', bottom: '5%', right: '5%', width: '350px', height: '350px', background: 'rgba(99,102,241,0.07)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

            {/* Navbar */}
            <div style={{
                background: 'rgba(255,255,255,0.04)',
                backdropFilter: 'blur(20px)',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
                padding: '14px 28px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                position: 'sticky', top: 0, zIndex: 100
            }}>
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
                <button
                    onClick={() => navigate('/dashboard')}
                    style={{
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.15)',
                        borderRadius: '10px', padding: '8px 18px',
                        color: '#94a3b8', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
                    }}
                >
                    {allShared ? '✓ Go to Dashboard' : 'Skip → Dashboard'}
                </button>
            </div>

            {/* Content */}
            <div style={{ maxWidth: '660px', margin: '0 auto', padding: '40px 20px', position: 'relative', zIndex: 10 }}>

                {/* Header */}
                <div style={{ marginBottom: '28px' }}>
                    <h1 style={{ color: 'white', fontSize: '24px', fontWeight: '800', margin: '0 0 6px 0' }}>Share Files</h1>
                    <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>
                        {files.length} files uploaded — choose how to share them
                    </p>
                </div>

                {/* Mode Toggle */}
                <div style={{
                    display: 'flex', gap: '8px', marginBottom: '24px',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '14px', padding: '6px'
                }}>
                    {[
                        { key: 'together', label: '🔗 Share All Together' },
                        { key: 'separate', label: '📋 Share Each Separately' }
                    ].map(m => (
                        <button
                            key={m.key}
                            onClick={() => setMode(m.key)}
                            style={{
                                flex: 1, padding: '10px',
                                borderRadius: '10px', border: 'none',
                                background: mode === m.key
                                    ? 'linear-gradient(135deg, #3b82f6, #6366f1)'
                                    : 'transparent',
                                color: mode === m.key ? 'white' : '#64748b',
                                fontSize: '13px', fontWeight: '700',
                                cursor: 'pointer',
                                boxShadow: mode === m.key ? '0 4px 12px rgba(59,130,246,0.3)' : 'none',
                                transition: 'all 0.2s'
                            }}
                        >
                            {m.label}
                        </button>
                    ))}
                </div>

                {/* ── TOGETHER MODE ── */}
                {mode === 'together' && (
                    <div style={{
                        background: 'rgba(255,255,255,0.05)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '24px', padding: '28px',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
                    }}>
                        <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '700', margin: '0 0 16px 0' }}>
                            Select Files To Include
                        </h3>

                        {/* File checkboxes */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
                            {files.map(file => (
                                <label
                                    key={file.id}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '12px',
                                        padding: '12px 16px',
                                        background: sharedFiles[file.id]
                                            ? 'rgba(34,197,94,0.08)'
                                            : selected[file.id]
                                                ? 'rgba(59,130,246,0.08)'
                                                : 'rgba(255,255,255,0.03)',
                                        border: sharedFiles[file.id]
                                            ? '1px solid rgba(34,197,94,0.3)'
                                            : selected[file.id]
                                                ? '1px solid rgba(59,130,246,0.3)'
                                                : '1px solid rgba(255,255,255,0.08)',
                                        borderRadius: '12px',
                                        cursor: sharedFiles[file.id] ? 'default' : 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selected[file.id] || false}
                                        onChange={e => setSelected({ ...selected, [file.id]: e.target.checked })}
                                        disabled={!!sharedFiles[file.id]}
                                        style={{ width: '16px', height: '16px', accentColor: '#6366f1', flexShrink: 0 }}
                                    />
                                    <span style={{
                                        color: sharedFiles[file.id] ? '#4ade80' : '#e2e8f0',
                                        fontSize: '14px', fontWeight: '500', flex: 1,
                                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                                    }}>
                                        📄 {file.name}
                                    </span>
                                    {sharedFiles[file.id] && (
                                        <span style={{ color: '#4ade80', fontSize: '12px', fontWeight: '700', flexShrink: 0 }}>✓ Shared</span>
                                    )}
                                </label>
                            ))}
                        </div>

                        {togetherError && (
                            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '12px 16px', borderRadius: '12px', marginBottom: '16px', fontSize: '14px' }}>
                                ⚠ {togetherError}
                            </div>
                        )}
                        {togetherSuccess && (
                            <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', color: '#4ade80', padding: '12px 16px', borderRadius: '12px', marginBottom: '16px', fontSize: '14px' }}>
                                ✓ {togetherSuccess} Redirecting...
                            </div>
                        )}

                        <form onSubmit={handleShareTogether}>
                            <div style={{ marginBottom: '16px' }}>
                                <label style={labelStyle}>RECEIVER EMAIL</label>
                                <input
                                    type="email" required
                                    value={togetherForm.receiverEmail}
                                    onChange={e => setTogetherForm({ ...togetherForm, receiverEmail: e.target.value })}
                                    placeholder="Enter receiver's email"
                                    style={inputStyle}
                                    onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.6)'}
                                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                                />
                            </div>

                            <div style={{ marginBottom: togetherStrength || togetherStrengthLoading ? '8px' : '16px' }}>
                                <label style={labelStyle}>SHARE PASSWORD</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type={showTogetherPw ? 'text' : 'password'} required
                                        value={togetherForm.password}
                                        onChange={e => setTogetherForm({ ...togetherForm, password: e.target.value })}
                                        placeholder="Set a password"
                                        style={{ ...inputStyle, paddingRight: '46px', border: `1px solid ${togetherStrength ? togetherStrength.color + '80' : 'rgba(255,255,255,0.15)'}`, transition: 'border-color 0.3s' }}
                                        onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.6)'}
                                        onBlur={e => e.target.style.borderColor = togetherStrength ? togetherStrength.color + '80' : 'rgba(255,255,255,0.15)'}
                                    />
                                    <button type="button" onClick={() => setShowTogetherPw(!showTogetherPw)} style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex' }}>
                                        <EyeIcon show={showTogetherPw} />
                                    </button>
                                </div>
                            </div>
                            <StrengthBox result={togetherStrength} loading={togetherStrengthLoading} />

                            <div style={{ marginBottom: '16px' }}>
                                <label style={labelStyle}>EXPIRY TIME</label>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                    {expiryOptions.map(opt => (
                                        <button key={opt.value} type="button"
                                            onClick={() => setTogetherForm({ ...togetherForm, expiryHours: opt.value })}
                                            style={{
                                                padding: '10px', borderRadius: '10px',
                                                border: togetherForm.expiryHours === opt.value ? '1px solid rgba(99,102,241,0.6)' : '1px solid rgba(255,255,255,0.1)',
                                                background: togetherForm.expiryHours === opt.value ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.04)',
                                                color: togetherForm.expiryHours === opt.value ? '#a5b4fc' : '#64748b',
                                                fontSize: '12px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.15s'
                                            }}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div style={{ marginBottom: '24px' }}>
                                <label style={{
                                    display: 'flex', alignItems: 'center', gap: '12px', padding: '14px',
                                    background: togetherForm.isOneTimeDownload ? 'rgba(249,115,22,0.08)' : 'rgba(255,255,255,0.04)',
                                    border: togetherForm.isOneTimeDownload ? '1px solid rgba(249,115,22,0.3)' : '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s'
                                }}
                                    onClick={() => setTogetherForm({ ...togetherForm, isOneTimeDownload: !togetherForm.isOneTimeDownload })}
                                >
                                    <div style={{
                                        width: '40px', height: '22px', flexShrink: 0,
                                        background: togetherForm.isOneTimeDownload ? '#f97316' : 'rgba(255,255,255,0.1)',
                                        borderRadius: '11px', position: 'relative', transition: 'background 0.2s'
                                    }}>
                                        <div style={{
                                            position: 'absolute', top: '3px',
                                            left: togetherForm.isOneTimeDownload ? '21px' : '3px',
                                            width: '16px', height: '16px', background: 'white',
                                            borderRadius: '50%', transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.3)'
                                        }} />
                                    </div>
                                    <div>
                                        <p style={{ color: '#e2e8f0', fontSize: '13px', fontWeight: '600', margin: '0 0 2px 0' }}>One-time download only</p>
                                        <p style={{ color: '#475569', fontSize: '12px', margin: 0 }}>File can only be downloaded once</p>
                                    </div>
                                </label>
                            </div>

                            <button type="submit" disabled={togetherLoading || !!togetherSuccess}
                                style={{
                                    width: '100%',
                                    background: togetherLoading || togetherSuccess ? 'rgba(99,102,241,0.3)' : 'linear-gradient(135deg, #3b82f6, #6366f1)',
                                    border: 'none', borderRadius: '14px', padding: '14px',
                                    color: 'white', fontSize: '14px', fontWeight: '700',
                                    cursor: togetherLoading || togetherSuccess ? 'not-allowed' : 'pointer',
                                    boxShadow: togetherLoading || togetherSuccess ? 'none' : '0 4px 20px rgba(59,130,246,0.35)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                                }}
                            >
                                {togetherLoading ? (
                                    <>
                                        <svg style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                        </svg>
                                        Sharing...
                                    </>
                                ) : 'Share Selected Files'}
                            </button>
                        </form>
                    </div>
                )}

                {/* ── SEPARATE MODE ── */}
                {mode === 'separate' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {files.map(file => (
                            <div key={file.id} style={{
                                background: 'rgba(255,255,255,0.05)',
                                backdropFilter: 'blur(20px)',
                                border: sharedFiles[file.id]
                                    ? '1px solid rgba(34,197,94,0.3)'
                                    : '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '20px', padding: '24px',
                                boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
                            }}>
                                {/* File header */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <span style={{ fontSize: '18px' }}>📄</span>
                                        <span style={{ color: 'white', fontSize: '14px', fontWeight: '700' }}>{file.name}</span>
                                    </div>
                                    {sharedFiles[file.id] && (
                                        <span style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', color: '#4ade80', padding: '3px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700' }}>
                                            ✓ Shared
                                        </span>
                                    )}
                                </div>

                                {separateError[file.id] && (
                                    <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '10px 14px', borderRadius: '10px', marginBottom: '14px', fontSize: '13px' }}>
                                        ⚠ {separateError[file.id]}
                                    </div>
                                )}

                                {!sharedFiles[file.id] ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        <div>
                                            <label style={labelStyle}>RECEIVER EMAIL</label>
                                            <input
                                                type="email"
                                                value={separateForms[file.id].receiverEmail}
                                                onChange={e => setSeparateForms({ ...separateForms, [file.id]: { ...separateForms[file.id], receiverEmail: e.target.value } })}
                                                placeholder="Receiver email"
                                                style={inputStyle}
                                                onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.6)'}
                                                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                                            />
                                        </div>

                                        <div>
                                            <label style={labelStyle}>SHARE PASSWORD</label>
                                            <div style={{ position: 'relative' }}>
                                                <input
                                                    type={separateForms[file.id].showPassword ? 'text' : 'password'}
                                                    value={separateForms[file.id].password}
                                                    onChange={e => {
                                                        const val = e.target.value
                                                        setSeparateForms({ ...separateForms, [file.id]: { ...separateForms[file.id], password: val } })
                                                        checkSeparatePassword(file.id, val)
                                                    }}
                                                    placeholder="Set a password"
                                                    style={{ ...inputStyle, paddingRight: '46px', border: `1px solid ${separateStrength[file.id] ? separateStrength[file.id].color + '80' : 'rgba(255,255,255,0.15)'}`, transition: 'border-color 0.3s' }}
                                                    onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.6)'}
                                                    onBlur={e => e.target.style.borderColor = separateStrength[file.id] ? separateStrength[file.id].color + '80' : 'rgba(255,255,255,0.15)'}
                                                />
                                                <button type="button"
                                                    onClick={() => setSeparateForms({ ...separateForms, [file.id]: { ...separateForms[file.id], showPassword: !separateForms[file.id].showPassword } })}
                                                    style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex' }}
                                                >
                                                    <EyeIcon show={separateForms[file.id].showPassword} />
                                                </button>
                                            </div>
                                            <div style={{ marginTop: '8px' }}>
                                                <StrengthBox result={separateStrength[file.id]} loading={separateStrengthLoading[file.id]} />
                                            </div>
                                        </div>

                                        <div>
                                            <label style={labelStyle}>EXPIRY TIME</label>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                                {expiryOptions.map(opt => (
                                                    <button key={opt.value} type="button"
                                                        onClick={() => setSeparateForms({ ...separateForms, [file.id]: { ...separateForms[file.id], expiryHours: opt.value } })}
                                                        style={{
                                                            padding: '9px', borderRadius: '10px',
                                                            border: separateForms[file.id].expiryHours === opt.value ? '1px solid rgba(99,102,241,0.6)' : '1px solid rgba(255,255,255,0.1)',
                                                            background: separateForms[file.id].expiryHours === opt.value ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.04)',
                                                            color: separateForms[file.id].expiryHours === opt.value ? '#a5b4fc' : '#64748b',
                                                            fontSize: '12px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.15s'
                                                        }}
                                                    >
                                                        {opt.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
                                            onClick={() => setSeparateForms({ ...separateForms, [file.id]: { ...separateForms[file.id], isOneTimeDownload: !separateForms[file.id].isOneTimeDownload } })}
                                        >
                                            <div style={{
                                                width: '36px', height: '20px', flexShrink: 0,
                                                background: separateForms[file.id].isOneTimeDownload ? '#f97316' : 'rgba(255,255,255,0.1)',
                                                borderRadius: '10px', position: 'relative', transition: 'background 0.2s'
                                            }}>
                                                <div style={{
                                                    position: 'absolute', top: '2px',
                                                    left: separateForms[file.id].isOneTimeDownload ? '18px' : '2px',
                                                    width: '16px', height: '16px', background: 'white',
                                                    borderRadius: '50%', transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
                                                }} />
                                            </div>
                                            <span style={{ color: '#94a3b8', fontSize: '13px' }}>One-time download only</span>
                                        </label>

                                        <button
                                            onClick={() => handleShareSeparate(file.id)}
                                            disabled={separateLoading[file.id]}
                                            style={{
                                                width: '100%',
                                                background: separateLoading[file.id] ? 'rgba(99,102,241,0.3)' : 'linear-gradient(135deg, #3b82f6, #6366f1)',
                                                border: 'none', borderRadius: '12px', padding: '12px',
                                                color: 'white', fontSize: '14px', fontWeight: '700',
                                                cursor: separateLoading[file.id] ? 'not-allowed' : 'pointer',
                                                boxShadow: separateLoading[file.id] ? 'none' : '0 4px 15px rgba(59,130,246,0.3)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                                            }}
                                        >
                                            {separateLoading[file.id] ? (
                                                <>
                                                    <svg style={{ width: '15px', height: '15px', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                        <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                                    </svg>
                                                    Sharing...
                                                </>
                                            ) : 'Share This File'}
                                        </button>
                                    </div>
                                ) : (
                                    <p style={{ color: '#4ade80', fontSize: '14px', textAlign: 'center', margin: 0 }}>
                                        ✓ Successfully shared
                                    </p>
                                )}
                            </div>
                        ))}

                        {allShared && (
                            <button
                                onClick={() => navigate('/dashboard')}
                                style={{
                                    width: '100%',
                                    background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                                    border: 'none', borderRadius: '14px', padding: '15px',
                                    color: 'white', fontSize: '15px', fontWeight: '700',
                                    cursor: 'pointer', boxShadow: '0 4px 20px rgba(34,197,94,0.35)'
                                }}
                            >
                                ✓ All Files Shared — Go to Dashboard
                            </button>
                        )}
                    </div>
                )}
            </div>

            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
    )
}

export default ShareMulti