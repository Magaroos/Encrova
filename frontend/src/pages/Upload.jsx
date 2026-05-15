import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'

const Upload = () => {
    const [files, setFiles] = useState([])
    const [uploading, setUploading] = useState(false)
    const [progress, setProgress] = useState({})
    const [error, setError] = useState('')
    const [dragOver, setDragOver] = useState(false)
    const navigate = useNavigate()

    const handleFileChange = (e) => {
        const selected = Array.from(e.target.files)
        setFiles(selected)
        setProgress({})
        setError('')
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setDragOver(false)
        const dropped = Array.from(e.dataTransfer.files)
        if (dropped.length > 0) {
            setFiles(dropped)
            setProgress({})
            setError('')
        }
    }

    const removeFile = (index) => {
        setFiles(files.filter((_, i) => i !== index))
    }

    const formatSize = (bytes) => {
        if (bytes < 1024) return `${bytes} B`
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (files.length === 0) return setError('Please select at least one file')
        setUploading(true)
        setError('')

        const initialProgress = {}
        files.forEach((_, i) => { initialProgress[i] = 'uploading' })
        setProgress(initialProgress)

        try {
            const formData = new FormData()
            files.forEach(file => formData.append('files', file))

            const res = await axios.post('/files/upload', formData, {
                onUploadProgress: (progressEvent) => {
                    const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
                    const newProgress = {}
                    files.forEach((_, i) => { newProgress[i] = percent < 100 ? 'uploading' : 'done' })
                    setProgress(newProgress)
                }
            })

            const doneProgress = {}
            files.forEach((_, i) => { doneProgress[i] = 'done' })
            setProgress(doneProgress)

            if (res.data.files.length === 1) {
                setTimeout(() => navigate(`/share/${res.data.files[0].id}`), 1000)
            } else {
                const fileIds = res.data.files.map(f => f.id).join(',')
                const fileNames = res.data.files.map(f => f.originalName).join('||')
                setTimeout(() => navigate(`/sharemulti?ids=${fileIds}&names=${encodeURIComponent(fileNames)}`), 1000)
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Upload failed')
            setUploading(false)
        }
    }

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)',
            position: 'relative'
        }}>
            {/* Background blobs */}
            <div style={{ position: 'fixed', top: '10%', left: '10%', width: '300px', height: '300px', background: 'rgba(59,130,246,0.07)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />
            <div style={{ position: 'fixed', bottom: '10%', right: '10%', width: '350px', height: '350px', background: 'rgba(99,102,241,0.07)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

            {/* Navbar */}
            <div style={{
                background: 'rgba(255,255,255,0.04)',
                backdropFilter: 'blur(20px)',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
                padding: '14px 28px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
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
                        borderRadius: '10px',
                        padding: '8px 18px',
                        color: '#94a3b8', fontSize: '14px', fontWeight: '600',
                        cursor: 'pointer'
                    }}
                >
                    ← Dashboard
                </button>
            </div>

            {/* Content */}
            <div style={{ maxWidth: '520px', margin: '0 auto', padding: '48px 20px', position: 'relative', zIndex: 10 }}>

                {/* Title */}
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{
                        width: '64px', height: '64px',
                        background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                        borderRadius: '18px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 16px',
                        boxShadow: '0 0 30px rgba(59,130,246,0.35)'
                    }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '28px', height: '28px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                    </div>
                    <h1 style={{ color: 'white', fontSize: '26px', fontWeight: '800', margin: '0 0 8px 0' }}>Upload Files</h1>
                    <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>Files are encrypted with AES-256 before upload</p>
                </div>

                {/* Card */}
                <div style={{
                    background: 'rgba(255,255,255,0.05)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '24px',
                    padding: '32px',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.4)'
                }}>
                    {/* Error */}
                    {error && (
                        <div style={{
                            background: 'rgba(239,68,68,0.1)',
                            border: '1px solid rgba(239,68,68,0.3)',
                            color: '#f87171', padding: '12px 16px',
                            borderRadius: '12px', marginBottom: '20px', fontSize: '14px'
                        }}>
                            ⚠ {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        {/* Drop Zone */}
                        <div
                            onClick={() => document.getElementById('fileInput').click()}
                            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                            onDragLeave={() => setDragOver(false)}
                            onDrop={handleDrop}
                            style={{
                                border: `2px dashed ${dragOver ? 'rgba(99,102,241,0.7)' : 'rgba(255,255,255,0.15)'}`,
                                borderRadius: '18px',
                                padding: '40px 20px',
                                textAlign: 'center',
                                cursor: 'pointer',
                                marginBottom: '24px',
                                background: dragOver ? 'rgba(99,102,241,0.08)' : 'rgba(255,255,255,0.02)',
                                transition: 'all 0.2s'
                            }}
                        >
                            <div style={{
                                width: '52px', height: '52px',
                                background: 'rgba(59,130,246,0.12)',
                                border: '1px solid rgba(59,130,246,0.25)',
                                borderRadius: '14px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                margin: '0 auto 14px'
                            }}>
                                <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '24px', height: '24px', color: '#60a5fa' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                </svg>
                            </div>
                            <p style={{ color: '#cbd5e1', fontSize: '15px', fontWeight: '600', margin: '0 0 6px 0' }}>
                                {dragOver ? 'Drop files here' : 'Click to browse or drag & drop'}
                            </p>
                            <p style={{ color: '#475569', fontSize: '13px', margin: 0 }}>
                                Multiple files supported
                            </p>
                            <input
                                id="fileInput"
                                type="file"
                                multiple
                                onChange={handleFileChange}
                                style={{ display: 'none' }}
                            />
                        </div>

                        {/* File List */}
                        {files.length > 0 && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
                                {files.map((file, index) => (
                                    <div key={index} style={{
                                        display: 'flex', alignItems: 'center',
                                        justifyContent: 'space-between',
                                        background: 'rgba(255,255,255,0.05)',
                                        border: '1px solid rgba(255,255,255,0.08)',
                                        borderRadius: '14px',
                                        padding: '12px 16px',
                                        gap: '12px'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                                            <div style={{
                                                width: '36px', height: '36px', flexShrink: 0,
                                                background: 'rgba(59,130,246,0.12)',
                                                border: '1px solid rgba(59,130,246,0.25)',
                                                borderRadius: '10px',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                                            }}>
                                                <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '16px', height: '16px', color: '#60a5fa' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                            </div>
                                            <div style={{ minWidth: 0 }}>
                                                <p style={{
                                                    color: '#e2e8f0', fontSize: '13px', fontWeight: '600',
                                                    margin: '0 0 2px 0',
                                                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                                                }}>
                                                    {file.name}
                                                </p>
                                                <p style={{ color: '#475569', fontSize: '12px', margin: 0 }}>
                                                    {formatSize(file.size)}
                                                </p>
                                            </div>
                                        </div>

                                        <div style={{ flexShrink: 0 }}>
                                            {progress[index] === 'uploading' && (
                                                <svg style={{ width: '18px', height: '18px', color: '#60a5fa', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                    <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                                </svg>
                                            )}
                                            {progress[index] === 'done' && (
                                                <span style={{ color: '#4ade80', fontSize: '13px', fontWeight: '700' }}>✓ Done</span>
                                            )}
                                            {!progress[index] && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeFile(index)}
                                                    style={{
                                                        background: 'rgba(239,68,68,0.1)',
                                                        border: '1px solid rgba(239,68,68,0.25)',
                                                        borderRadius: '8px',
                                                        padding: '4px 10px',
                                                        color: '#f87171', fontSize: '12px',
                                                        fontWeight: '600', cursor: 'pointer'
                                                    }}
                                                >
                                                    ✕
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Upload Button */}
                        <button
                            type="submit"
                            disabled={uploading || files.length === 0}
                            style={{
                                width: '100%',
                                background: uploading || files.length === 0
                                    ? 'rgba(99,102,241,0.3)'
                                    : 'linear-gradient(135deg, #3b82f6, #6366f1)',
                                border: 'none', borderRadius: '14px',
                                padding: '15px',
                                color: 'white', fontSize: '15px', fontWeight: '700',
                                cursor: uploading || files.length === 0 ? 'not-allowed' : 'pointer',
                                boxShadow: uploading || files.length === 0 ? 'none' : '0 4px 20px rgba(59,130,246,0.4)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                                transition: 'all 0.2s'
                            }}
                        >
                            {uploading ? (
                                <>
                                    <svg style={{ width: '18px', height: '18px', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                    </svg>
                                    Encrypting & Uploading...
                                </>
                            ) : (
                                <>
                                    <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                    </svg>
                                    {files.length > 0
                                        ? `Upload ${files.length} File${files.length > 1 ? 's' : ''}`
                                        : 'Upload Files'}
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* Encryption note */}
                <p style={{ textAlign: 'center', color: '#f3f3f3', fontSize: '13px', marginTop: '20px' }}>
                    🔒 All files are encrypted with AES-256 before being stored
                </p>
            </div>

            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
    )
}

export default Upload