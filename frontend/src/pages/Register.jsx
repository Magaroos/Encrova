import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from '../api/axios'

const Register = () => {
    const [form, setForm] = useState({ name: '', email: '', password: '' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)

    // AI Password Strength State
    const [strengthResult, setStrengthResult] = useState(null)  // { strength, score, tip, color }
    const [strengthLoading, setStrengthLoading] = useState(false)
    const debounceTimer = useRef(null)

    const navigate = useNavigate()

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    // ✅ AI password strength check — triggers after user stops typing for 600ms
    useEffect(() => {
        if (!form.password) {
            setStrengthResult(null)
            return
        }
        if (form.password.length < 4) {
            setStrengthResult(null)
            return
        }

        // Debounce — wait 600ms after user stops typing before calling AI
        clearTimeout(debounceTimer.current)
        debounceTimer.current = setTimeout(async () => {
            setStrengthLoading(true)
            try {
                const res = await axios.post('/ai/passwordstrength', { password: form.password })
                setStrengthResult(res.data)
            } catch (err) {
                console.log('Strength check error:', err)
                setStrengthResult(null)
            } finally {
                setStrengthLoading(false)
            }
        }, 600)

        return () => clearTimeout(debounceTimer.current)
    }, [form.password])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            await axios.post('/auth/register', form)
            navigate('/login')
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed')
        } finally {
            setLoading(false)
        }
    }

    // Strength bar — 3 segments (WEAK=1, MEDIUM=2, STRONG=3)
    const getStrengthSegments = () => {
        if (!strengthResult) return 0
        if (strengthResult.strength === 'WEAK') return 1
        if (strengthResult.strength === 'MEDIUM') return 2
        return 3
    }

    return (
        <div
            className="min-h-screen flex items-center justify-center px-4"
            style={{
                position: 'relative',
                background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)'
            }}
        >
            {/* Background circles */}
            <div style={{
                position: 'absolute', top: '10%', right: '10%',
                width: '300px', height: '300px',
                background: 'rgba(99,102,241,0.08)',
                borderRadius: '50%', filter: 'blur(60px)'
            }}></div>
            <div style={{
                position: 'absolute', bottom: '10%', left: '10%',
                width: '400px', height: '400px',
                background: 'rgba(59,130,246,0.08)',
                borderRadius: '50%', filter: 'blur(80px)'
            }}></div>

    
            {/* Back to Landing */}
            <div style={{ position: 'absolute', top: '24px', left: '24px' }}>
                <button onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', padding: '9px 16px', color: '#94a3b8', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
                    ← Back to Home
                </button>
            </div>
        <div className="w-full max-w-md relative z-10">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div style={{
                        display: 'inline-flex', alignItems: 'center',
                        justifyContent: 'center', width: '70px', height: '70px',
                        background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                        borderRadius: '20px', marginBottom: '16px',
                        boxShadow: '0 0 30px rgba(59,130,246,0.4)'
                    }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{width:'32px',height:'32px',color:'white'}} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <h1 style={{fontSize:'28px', fontWeight:'800', color:'white', margin:'0'}}>Encrova</h1>
                    <p style={{color:'#94a3b8', fontSize:'14px', marginTop:'6px'}}>Create your secure account</p>
                </div>

                {/* Card */}
                <div style={{
                    background: 'rgba(255,255,255,0.05)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '24px',
                    padding: '40px',
                    boxShadow: '0 25px 50px rgba(0,0,0,0.5)'
                }}>
                    <h2 style={{color:'white', fontSize:'22px', fontWeight:'700', marginBottom:'24px'}}>
                        Create account 🚀
                    </h2>

                    {error && (
                        <div style={{
                            background: 'rgba(239,68,68,0.1)',
                            border: '1px solid rgba(239,68,68,0.3)',
                            color: '#f87171', padding: '12px 16px',
                            borderRadius: '12px', marginBottom: '20px',
                            fontSize: '14px'
                        }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        {/* Full Name */}
                        <div style={{marginBottom:'20px'}}>
                            <label style={{color:'#94a3b8', fontSize:'13px', fontWeight:'600', display:'block', marginBottom:'8px', letterSpacing:'0.5px'}}>
                                FULL NAME
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                placeholder="John Doe"
                                style={{
                                    width: '100%', background: 'rgba(255,255,255,0.07)',
                                    border: '1px solid rgba(255,255,255,0.15)',
                                    borderRadius: '12px', padding: '14px 16px',
                                    color: 'white', fontSize: '15px',
                                    outline: 'none', boxSizing: 'border-box'
                                }}
                                onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.6)'}
                                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                            />
                        </div>

                        {/* Email */}
                        <div style={{marginBottom:'20px'}}>
                            <label style={{color:'#94a3b8', fontSize:'13px', fontWeight:'600', display:'block', marginBottom:'8px', letterSpacing:'0.5px'}}>
                                EMAIL ADDRESS
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                required
                                placeholder="you@example.com"
                                style={{
                                    width: '100%', background: 'rgba(255,255,255,0.07)',
                                    border: '1px solid rgba(255,255,255,0.15)',
                                    borderRadius: '12px', padding: '14px 16px',
                                    color: 'white', fontSize: '15px',
                                    outline: 'none', boxSizing: 'border-box'
                                }}
                                onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.6)'}
                                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                            />
                        </div>

                        {/* Password */}
                        <div style={{marginBottom: strengthResult ? '12px' : '28px'}}>
                            <label style={{color:'#94a3b8', fontSize:'13px', fontWeight:'600', display:'block', marginBottom:'8px', letterSpacing:'0.5px'}}>
                                PASSWORD
                            </label>
                            <div style={{position:'relative'}}>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    required
                                    placeholder="Create a strong password"
                                    style={{
                                        width: '100%', background: 'rgba(255,255,255,0.07)',
                                        border: `1px solid ${strengthResult ? strengthResult.color + '80' : 'rgba(255,255,255,0.15)'}`,
                                        borderRadius: '12px', padding: '14px 48px 14px 16px',
                                        color: 'white', fontSize: '15px',
                                        outline: 'none', boxSizing: 'border-box',
                                        transition: 'border-color 0.3s'
                                    }}
                                    onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.6)'}
                                    onBlur={e => e.target.style.borderColor = strengthResult ? strengthResult.color + '80' : 'rgba(255,255,255,0.15)'}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        position:'absolute', right:'14px', top:'50%',
                                        transform:'translateY(-50%)',
                                        background:'none', border:'none',
                                        color:'#64748b', cursor:'pointer',
                                        padding:'0', display:'flex'
                                    }}
                                >
                                    {showPassword ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" style={{width:'20px',height:'20px'}} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 4.411m0 0L21 21" />
                                        </svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" style={{width:'20px',height:'20px'}} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* ✅ AI Password Strength Indicator */}
                        {(strengthLoading || strengthResult) && (
                            <div style={{
                                marginBottom: '24px',
                                padding: '14px 16px',
                                background: 'rgba(255,255,255,0.04)',
                                borderRadius: '12px',
                                border: '1px solid rgba(255,255,255,0.08)'
                            }}>
                                {strengthLoading ? (
                                    <div style={{display:'flex', alignItems:'center', gap:'8px', color:'#64748b', fontSize:'13px'}}>
                                        <svg className="animate-spin" style={{width:'14px',height:'14px'}} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                                        </svg>
                                        AI is analysing your password...
                                    </div>
                                ) : strengthResult && (
                                    <>
                                        {/* Header row */}
                                        <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'10px'}}>
                                            <div style={{display:'flex', alignItems:'center', gap:'6px'}}>
                                                <span style={{fontSize:'12px', color:'#64748b', fontWeight:'600', letterSpacing:'0.5px'}}>
                                                    🤖 AI STRENGTH
                                                </span>
                                            </div>
                                            <span style={{
                                                fontSize:'13px', fontWeight:'800',
                                                color: strengthResult.color,
                                                letterSpacing: '1px'
                                            }}>
                                                {strengthResult.strength}
                                            </span>
                                        </div>

                                        {/* 3-segment bar */}
                                        <div style={{display:'flex', gap:'4px', marginBottom:'10px'}}>
                                            {[1, 2, 3].map(seg => (
                                                <div key={seg} style={{
                                                    flex: 1, height: '5px',
                                                    borderRadius: '99px',
                                                    background: getStrengthSegments() >= seg
                                                        ? strengthResult.color
                                                        : 'rgba(255,255,255,0.1)',
                                                    transition: 'background 0.4s ease'
                                                }} />
                                            ))}
                                        </div>

                                        {/* Score */}
                                        <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: strengthResult.tip ? '8px' : '0'}}>
                                            <span style={{fontSize:'12px', color:'#475569'}}>
                                                Score: {strengthResult.score}/10
                                            </span>
                                            <div style={{display:'flex', gap:'3px'}}>
                                                {[...Array(10)].map((_, i) => (
                                                    <div key={i} style={{
                                                        width: '14px', height: '4px',
                                                        borderRadius: '2px',
                                                        background: i < strengthResult.score
                                                            ? strengthResult.color
                                                            : 'rgba(255,255,255,0.08)',
                                                        transition: 'background 0.3s'
                                                    }} />
                                                ))}
                                            </div>
                                        </div>

                                        {/* AI Tip */}
                                        {strengthResult.tip && (
                                            <div style={{
                                                marginTop: '8px',
                                                padding: '8px 12px',
                                                background: `${strengthResult.color}15`,
                                                borderRadius: '8px',
                                                borderLeft: `3px solid ${strengthResult.color}`,
                                                fontSize: '12px',
                                                color: '#94a3b8'
                                            }}>
                                                💡 {strengthResult.tip}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                width: '100%',
                                background: loading ? 'rgba(59,130,246,0.5)' : 'linear-gradient(135deg, #3b82f6, #6366f1)',
                                border: 'none', borderRadius: '12px',
                                padding: '14px', color: 'white',
                                fontSize: '16px', fontWeight: '700',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                boxShadow: '0 4px 20px rgba(59,130,246,0.4)',
                                transition: 'all 0.2s',
                                display: 'flex', alignItems: 'center',
                                justifyContent: 'center', gap: '8px'
                            }}
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin" style={{width:'20px',height:'20px'}} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                                    </svg>
                                    Creating account...
                                </>
                            ) : '✨ Create Account'}
                        </button>
                    </form>

                    <p style={{textAlign:'center', color:'#64748b', fontSize:'14px', marginTop:'24px'}}>
                        Already have an account?{' '}
                        <Link to="/login" style={{color:'#60a5fa', fontWeight:'600', textDecoration:'none'}}>
                            Login
                        </Link>
                    </p>
                </div>

                <p style={{textAlign:'center', color:'#334155', fontSize:'12px', marginTop:'24px'}}>
                    🔒 AES-256 Encrypted • Zero Knowledge • Secure
                </p>
            </div>
        </div>
    )
}

export default Register