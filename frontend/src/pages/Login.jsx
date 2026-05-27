import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'

const Login = () => {
    const [form, setForm] = useState({ email: '', password: '' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const navigate = useNavigate()
    const { login } = useAuth()

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            const res = await axios.post('/auth/login', form)
            login(res.data.user, res.data.token)
            navigate('/dashboard')
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed')
        } finally {
            setLoading(false)
        }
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
                position: 'absolute', top: '10%', left: '10%',
                width: '300px', height: '300px',
                background: 'rgba(59,130,246,0.08)',
                borderRadius: '50%', filter: 'blur(60px)'
            }}></div>
            <div style={{
                position: 'absolute', bottom: '10%', right: '10%',
                width: '400px', height: '400px',
                background: 'rgba(99,102,241,0.08)',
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
                    <p style={{color:'#94a3b8', fontSize:'14px', marginTop:'6px'}}>Encrypted file sharing platform</p>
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
                        Welcome back 👋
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
                                    outline: 'none', boxSizing: 'border-box',
                                    transition: 'border 0.2s'
                                }}
                                onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.6)'}
                                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                            />
                        </div>

                        <div style={{marginBottom:'28px'}}>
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
                                    placeholder="Enter your password"
                                    style={{
                                        width: '100%', background: 'rgba(255,255,255,0.07)',
                                        border: '1px solid rgba(255,255,255,0.15)',
                                        borderRadius: '12px', padding: '14px 48px 14px 16px',
                                        color: 'white', fontSize: '15px',
                                        outline: 'none', boxSizing: 'border-box',
                                        transition: 'border 0.2s'
                                    }}
                                    onFocus={e => e.target.style.borderColor = 'rgba(59,130,246,0.6)'}
                                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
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
                                    Logging in...
                                </>
                            ) : '🔐 Login to SecureShare'}
                        </button>
                    </form>

                    <p style={{textAlign:'center', color:'#64748b', fontSize:'14px', marginTop:'24px'}}>
                        Don't have an account?{' '}
                        <Link to="/register" style={{color:'#60a5fa', fontWeight:'600', textDecoration:'none'}}>
                            Create account
                        </Link>
                    </p>
                </div>

                <p style={{textAlign:'center', color:'#ffffff', fontSize:'12px', marginTop:'24px'}}>
                    🔒 AES-256 Encrypted • Zero Knowledge • Secure
                </p>
            </div>
        </div>
    )
}

export default Login