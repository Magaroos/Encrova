import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'

const LandingPage = () => {
    const navigate = useNavigate()
    const [scrolled, setScrolled] = useState(false)
    const [menuOpen, setMenuOpen] = useState(false)

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 40)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const scrollTo = (id) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
        setMenuOpen(false)
    }

    const navLinks = [
        { label: 'Home', id: 'hero' },
        { label: 'Features', id: 'features' },
        { label: 'Security', id: 'security' },
        { label: 'About', id: 'about' },
        { label: 'Contact', id: 'contact' },
    ]

    const steps = [
        { num: '01', icon: '⬆', title: 'Upload', desc: 'Upload your files securely to the platform. Supports single and multiple files.' },
        { num: '02', icon: '🔒', title: 'Encrypt', desc: 'Files are encrypted using AES-256 military-grade encryption before cloud storage.' },
        { num: '03', icon: '🔗', title: 'Share', desc: 'Generate encrova links with password, expiry, and download limit controls.' },
        { num: '04', icon: '⬇', title: 'Access', desc: 'Authorized users enter the password and safely download the decrypted file.' },
    ]

    const features = [
        { icon: '🔒', title: 'AES-256 Encryption', desc: 'Every file is encrypted with military-grade AES-256 before being stored in the cloud.' },
        { icon: '📦', title: 'Multi-file Sharing', desc: 'Share multiple files as a group under one password with a single access link.' },
        { icon: '1️⃣', title: 'One-Time Download', desc: 'Files can be set to allow only one download — after that, access is permanently blocked.' },
        { icon: '⏱', title: 'Auto Expiry', desc: 'Set file expiry to 1 hour, 24 hours, or 7 days. Files are auto-deleted after expiry.' },
        { icon: '☁', title: 'Cloud Storage', desc: 'Files stored securely on Cloudinary. Encrypted content is never accessible in raw form.' },
        { icon: '📋', title: 'Audit Logs', desc: 'Every access attempt is logged — who, when, from where, and whether it succeeded.' },
        { icon: '🤖', title: 'AI Assistant', desc: 'Integrated AI assistant to help users navigate the platform and answer questions intelligently.' },
        { icon: '🚫', title: 'Access Revocation', desc: 'Revoke file or group access instantly for any receiver at any time.' },
    ]

    const technologies = [
        { name: 'React', role: 'Frontend', color: '#61dafb', bg: 'rgba(97,218,251,0.1)', border: 'rgba(97,218,251,0.2)' },
        { name: 'Node.js', role: 'Backend', color: '#84cc16', bg: 'rgba(132,204,22,0.1)', border: 'rgba(132,204,22,0.2)' },
        { name: 'MongoDB', role: 'Database', color: '#4ade80', bg: 'rgba(74,222,128,0.1)', border: 'rgba(74,222,128,0.2)' },
        { name: 'Cloudinary', role: 'File Storage', color: '#60a5fa', bg: 'rgba(96,165,250,0.1)', border: 'rgba(96,165,250,0.2)' },
        { name: 'JWT', role: 'Authentication', color: '#f472b6', bg: 'rgba(244,114,182,0.1)', border: 'rgba(244,114,182,0.2)' },
        { name: 'OpenAI API', role: 'AI Assistant', color: '#a78bfa', bg: 'rgba(167,139,250,0.1)', border: 'rgba(167,139,250,0.2)' },
    ]

    const securityPoints = [
        { icon: '🔐', title: 'AES-256 Encryption', desc: 'Every file is encrypted on the server before being uploaded to cloud storage. Even if storage is compromised, files remain completely unreadable without the decryption key.' },
        { icon: '🪙', title: 'JWT Authentication', desc: 'Users are authenticated using signed JSON Web Tokens. Every API request is independently verified — no session data stored on the server.' },
        { icon: '👤', title: 'Role-Based Access Control', desc: 'Two roles — User and Admin. Access rights are enforced at the backend middleware level. Admin can view all system logs; users only see their own data.' },
        { icon: '🔑', title: 'Password Protection', desc: 'Share passwords are hashed with bcrypt — the industry standard since 1999. Passwords are never stored in plain text. Even database access cannot reveal them.' },
    ]

    return (
        <div style={{ background: '#0f172a', minHeight: '100vh', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>

            {/* ── NAVBAR ── */}
            <div style={{
                position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
                background: scrolled ? 'rgba(15,23,42,0.96)' : 'rgba(15,23,42,0.5)',
                backdropFilter: 'blur(20px)',
                borderBottom: scrolled ? '1px solid rgba(255,255,255,0.08)' : '1px solid transparent',
                padding: '14px 48px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                transition: 'all 0.3s'
            }}>
                {/* Logo */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => scrollTo('hero')}>
                    <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(59,130,246,0.4)' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '18px', height: '18px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <span style={{ color: 'white', fontWeight: '800', fontSize: '20px' }}>Encrova</span>
                </div>

                {/* Nav Links */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {navLinks.map((link, i) => (
                        <button key={i} onClick={() => scrollTo(link.id)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '14px', fontWeight: '500', cursor: 'pointer', padding: '8px 16px', borderRadius: '8px', transition: 'color 0.2s' }}
                            onMouseEnter={e => e.currentTarget.style.color = 'white'}
                            onMouseLeave={e => e.currentTarget.style.color = '#94a3b8'}>
                            {link.label}
                        </button>
                    ))}
                    <div style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.1)', margin: '0 8px' }} />
                    <button onClick={() => navigate('/login')} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', padding: '8px 20px', color: '#e2e8f0', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
                        Login
                    </button>
                    <button onClick={() => navigate('/register')} style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)', border: 'none', borderRadius: '10px', padding: '8px 20px', color: 'white', fontSize: '14px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 15px rgba(59,130,246,0.35)', marginLeft: '4px' }}>
                        Register
                    </button>
                </div>
            </div>

            {/* ── HERO ── */}
            <div id="hero" style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '120px 24px 80px', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translateX(-50%)', width: '700px', height: '500px', background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', top: '15%', left: '8%', width: '280px', height: '280px', background: 'rgba(59,130,246,0.06)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', bottom: '15%', right: '8%', width: '320px', height: '320px', background: 'rgba(168,85,247,0.06)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

                <div style={{ position: 'relative', zIndex: 10, maxWidth: '800px' }}>
                    <div style={{ display: 'inline-block', background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '20px', padding: '6px 18px', marginBottom: '32px' }}>
                        <span style={{ color: '#a5b4fc', fontSize: '13px', fontWeight: '600' }}>🔒 AES-256 Encrypted · JWT Authenticated · Fully Audited</span>
                    </div>

                    <h1 style={{ color: 'white', fontSize: '58px', fontWeight: '900', margin: '0 0 24px 0', lineHeight: 1.1, letterSpacing: '-1.5px' }}>
                        Secure Cloud-Based{' '}
                        <span style={{ background: 'linear-gradient(135deg, #3b82f6, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            File Sharing Platform
                        </span>
                    </h1>

                    <p style={{ color: '#64748b', fontSize: '19px', lineHeight: 1.8, margin: '0 0 44px 0', maxWidth: '580px', marginLeft: 'auto', marginRight: 'auto' }}>
                        Upload, encrypt, and share files securely with password protection, expiry controls, and cloud storage.
                    </p>

                    <div style={{ display: 'flex', gap: '14px', justifyContent: 'center' }}>
                        <button onClick={() => navigate('/register')} style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)', border: 'none', borderRadius: '14px', padding: '16px 40px', color: 'white', fontSize: '16px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 8px 30px rgba(59,130,246,0.4)' }}>
                            Get Started →
                        </button>
                        <button onClick={() => scrollTo('howitworks')} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '14px', padding: '16px 40px', color: '#e2e8f0', fontSize: '16px', fontWeight: '600', cursor: 'pointer' }}>
                            Learn More
                        </button>
                    </div>

                    {/* Trust badges */}
                    <div style={{ display: 'flex', gap: '32px', justifyContent: 'center', marginTop: '56px', flexWrap: 'wrap' }}>
                        {['🔒 AES-256 Encrypted', '🚫 Zero Plain Text', '📋 Full Audit Trail', '⏱ Auto Expiry'].map((b, i) => (
                            <span key={i} style={{ color: '#334155', fontSize: '13px', fontWeight: '500' }}>{b}</span>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── WHY ENCROVA ── */}
            <div style={{ background: 'rgba(255,255,255,0.02)', borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: '100px 48px' }}>
                <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '56px' }}>
                        <h2 style={{ color: 'white', fontSize: '38px', fontWeight: '900', margin: '0 0 16px 0', letterSpacing: '-0.5px' }}>Why Encrova?</h2>
                        <p style={{ color: '#64748b', fontSize: '16px', margin: 0 }}>Traditional file sharing systems leave your data exposed. Encrova changes that.</p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                        {/* Problem */}
                        <div style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '20px', padding: '36px' }}>
                            <h3 style={{ color: '#f87171', fontSize: '18px', fontWeight: '800', margin: '0 0 20px 0' }}>❌ Traditional File Sharing</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                {[
                                    'Files stored as plain text — anyone with storage access can read them',
                                    'No password protection — anyone with a link can download',
                                    'No expiry — shared links work forever',
                                    'No logs — no way to know who accessed your files',
                                    'No revocation — once shared, you cannot take back access',
                                ].map((p, i) => (
                                    <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                                        <span style={{ color: '#ef4444', flexShrink: 0, marginTop: '2px' }}>✗</span>
                                        <span style={{ color: '#64748b', fontSize: '14px', lineHeight: 1.6 }}>{p}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Solution */}
                        <div style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.15)', borderRadius: '20px', padding: '36px' }}>
                            <h3 style={{ color: '#4ade80', fontSize: '18px', fontWeight: '800', margin: '0 0 20px 0' }}>✅ Encrova</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                {[
                                    'AES-256 encryption — files are unreadable even if storage is hacked',
                                    'Password protected sharing — only authorized receivers can download',
                                    'Expiry control — files auto-delete after set time',
                                    'Full audit logging — every access attempt recorded with IP and reason',
                                    'Instant revocation — remove any receiver\'s access at any time',
                                ].map((s, i) => (
                                    <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                                        <span style={{ color: '#22c55e', flexShrink: 0, marginTop: '2px' }}>✓</span>
                                        <span style={{ color: '#64748b', fontSize: '14px', lineHeight: 1.6 }}>{s}</span>
                                    </div>
                                ))}
                            </div>
                        </div>                                                                                                                                     
                    </div>

                    <div style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '16px', padding: '24px 32px', marginTop: '24px', textAlign: 'center' }}>
                        <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: 1.8, margin: 0, fontStyle: 'italic' }}>
                            "Traditional file sharing systems are vulnerable to unauthorized access and data leakage. Encrova protects files using encryption, access control, and secure cloud storage."
                        </p>
                    </div>
                </div>
            </div>

            {/* ── HOW IT WORKS ── */}
            <div id="howitworks" style={{ padding: '100px 48px' }}>
                <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '56px' }}>
                        <h2 style={{ color: 'white', fontSize: '38px', fontWeight: '900', margin: '0 0 16px 0', letterSpacing: '-0.5px' }}>How It Works</h2>
                        <p style={{ color: '#64748b', fontSize: '16px', margin: 0 }}>Four simple steps from upload to secure delivery.</p>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                        {steps.map((s, i) => (
                            <div key={i} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '32px 24px', position: 'relative', overflow: 'hidden', textAlign: 'center' }}>
                                <div style={{ position: 'absolute', top: '12px', right: '16px', color: 'rgba(255,255,255,0.04)', fontSize: '56px', fontWeight: '900', lineHeight: 1 }}>{s.num}</div>
                                <div style={{ width: '56px', height: '56px', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', margin: '0 auto 20px', boxShadow: '0 0 24px rgba(59,130,246,0.3)' }}>
                                    {s.icon}
                                </div>
                                <h3 style={{ color: 'white', fontSize: '18px', fontWeight: '800', margin: '0 0 12px 0' }}>{s.title}</h3>
                                <p style={{ color: '#475569', fontSize: '13px', lineHeight: 1.7, margin: 0 }}>{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── FEATURES ── */}
            <div id="features" style={{ background: 'rgba(255,255,255,0.02)', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)', padding: '100px 48px' }}>
                <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '56px' }}>
                        <h2 style={{ color: 'white', fontSize: '38px', fontWeight: '900', margin: '0 0 16px 0', letterSpacing: '-0.5px' }}>Features</h2>
                        <p style={{ color: '#64748b', fontSize: '16px', margin: 0 }}>Everything you need for secure, controlled, and audited file sharing.</p>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                        {features.map((f, i) => (
                            <div key={i} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '28px 24px', transition: 'all 0.2s', cursor: 'default' }}
                                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'; e.currentTarget.style.transform = 'translateY(-3px)' }}
                                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.transform = 'translateY(0)' }}>
                                <span style={{ fontSize: '30px', display: 'block', marginBottom: '16px' }}>{f.icon}</span>
                                <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '700', margin: '0 0 10px 0' }}>{f.title}</h3>
                                <p style={{ color: '#475569', fontSize: '13px', lineHeight: 1.7, margin: 0 }}>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── TECHNOLOGIES ── */}
            <div style={{ padding: '100px 48px' }}>
                <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '56px' }}>
                        <h2 style={{ color: 'white', fontSize: '38px', fontWeight: '900', margin: '0 0 16px 0', letterSpacing: '-0.5px' }}>Technologies Used</h2>
                        <p style={{ color: '#64748b', fontSize: '16px', margin: 0 }}>Built on modern, industry-trusted technologies.</p>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                        {technologies.map((t, i) => (
                            <div key={i} style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: '18px', padding: '28px 24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ width: '48px', height: '48px', background: `${t.color}20`, border: `1px solid ${t.color}40`, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <span style={{ color: t.color, fontSize: '20px', fontWeight: '900' }}>{t.name.charAt(0)}</span>
                                </div>
                                <div>
                                    <p style={{ color: t.color, fontWeight: '800', fontSize: '16px', margin: '0 0 2px 0' }}>{t.name}</p>
                                    <p style={{ color: '#475569', fontSize: '12px', margin: 0 }}>{t.role}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── AI ASSISTANT ── */}
            <div style={{ background: 'rgba(99,102,241,0.05)', borderTop: '1px solid rgba(99,102,241,0.15)', borderBottom: '1px solid rgba(99,102,241,0.15)', padding: '100px 48px' }}>
                <div style={{ maxWidth: '900px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '56px', alignItems: 'center' }}>
                    <div>
                        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
                            <h2 style={{ color: 'white', fontSize: '38px', fontWeight: '900', margin: '0 0 16px 0', letterSpacing: '-0.5px' }}>AI ChatBot</h2>
                            <p style={{ color: '#64748b', fontSize: '16px', margin: 0 }}>Everything you need for secure, controlled, and audited file sharing.</p>
                        </div>
                        <div style={{ display: 'inline-block', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '20px', padding: '5px 16px', marginBottom: '20px' }}>
                            <span style={{ color: '#a5b4fc', fontSize: '12px', fontWeight: '700' }}>🤖 NEW FEATURE</span>
                        </div>
                        <h2 style={{ color: 'white', fontSize: '36px', fontWeight: '900', margin: '0 0 16px 0', lineHeight: 1.2, letterSpacing: '-0.5px' }}>
                            Integrated AI Assistant
                        </h2>
                        <p style={{ color: '#64748b', fontSize: '15px', lineHeight: 1.8, margin: '0 0 28px 0' }}>
                            Encrova includes an intelligent AI assistant to help users navigate the platform, understand security features, and get instant answers to their questions.
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {[
                                'Answers questions about file sharing and security',
                                'Guides users through the platform features',
                                'Provides intelligent support 24/7',
                                'Powered by advanced language model technology',
                            ].map((p, i) => (
                                <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                    <span style={{ color: '#6366f1', fontWeight: '700', flexShrink: 0 }}>✓</span>
                                    <span style={{ color: '#64748b', fontSize: '14px' }}>{p}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* AI Chat Preview */}
                    <div style={{ background: 'rgba(15,23,42,0.8)', border: '1px solid rgba(99,102,241,0.25)', borderRadius: '20px', padding: '24px', boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                            <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, #6366f1, #a855f7)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>🤖</div>
                            <div>
                                <p style={{ color: 'white', fontWeight: '700', fontSize: '13px', margin: 0 }}>Encrova AI</p>
                                <p style={{ color: '#22c55e', fontSize: '11px', margin: 0 }}>● Online</p>
                            </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '12px 12px 12px 4px', padding: '12px 16px', maxWidth: '85%' }}>
                                <p style={{ color: '#e2e8f0', fontSize: '13px', margin: 0, lineHeight: 1.6 }}>Hello! I am your Encrova assistant. How can I help you today?</p>
                            </div>
                            <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px 12px 4px 12px', padding: '12px 16px', maxWidth: '85%', alignSelf: 'flex-end' }}>
                                <p style={{ color: '#e2e8f0', fontSize: '13px', margin: 0, lineHeight: 1.6 }}>How does file encryption work?</p>
                            </div>
                            <div style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '12px 12px 12px 4px', padding: '12px 16px', maxWidth: '90%' }}>
                                <p style={{ color: '#e2e8f0', fontSize: '13px', margin: 0, lineHeight: 1.6 }}>Your files are encrypted using AES-256 — the same standard used by banks and governments. The key is stored separately so even storage access cannot reveal your files.</p>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                            <input style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '10px 14px', color: '#64748b', fontSize: '13px', outline: 'none' }} placeholder="Ask anything..." readOnly />
                            <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, #6366f1, #a855f7)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                                <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '16px', height: '16px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── SECURITY ── */}
            <div id="security" style={{ padding: '100px 48px' }}>
                <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '56px' }}>
                        <h2 style={{ color: 'white', fontSize: '38px', fontWeight: '900', margin: '0 0 16px 0', letterSpacing: '-0.5px' }}>Security</h2>
                        <p style={{ color: '#64748b', fontSize: '16px', margin: 0, maxWidth: '520px', marginLeft: 'auto', marginRight: 'auto' }}>
                            Built on proven, industry-standard cryptographic techniques. No experimental security — only trusted standards.
                        </p>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                        {securityPoints.map((s, i) => (
                            <div key={i} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '20px', padding: '32px', display: 'flex', gap: '20px' }}>
                                <div style={{ width: '52px', height: '52px', background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0 }}>
                                    {s.icon}
                                </div>
                                <div>
                                    <h3 style={{ color: 'white', fontSize: '16px', fontWeight: '700', margin: '0 0 10px 0' }}>{s.title}</h3>
                                    <p style={{ color: '#475569', fontSize: '14px', lineHeight: 1.7, margin: 0 }}>{s.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── ABOUT ── */}
            <div id="about" style={{ background: 'rgba(255,255,255,0.02)', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)', padding: '100px 48px' }}>
                <div style={{ maxWidth: '780px', margin: '0 auto', textAlign: 'center' }}>
                    <h2 style={{ color: 'white', fontSize: '38px', fontWeight: '900', margin: '0 0 20px 0', letterSpacing: '-0.5px' }}>About This Project</h2>
                    <p style={{ color: '#64748b', fontSize: '16px', lineHeight: 1.9, margin: '0 0 32px 0' }}>
                        Encrova is a final year project titled <span style={{ color: '#94a3b8', fontWeight: '600' }}>"Secure Cloud-Based File Sharing System using Cyber Security Techniques"</span>. It addresses the real-world problem of insecure file sharing by implementing military-grade encryption, access control, and audit logging on a modern full-stack web application.
                    </p>
                    <p style={{ color: '#64748b', fontSize: '16px', lineHeight: 1.9, margin: '0 0 40px 0' }}>
                        The system goes beyond the base paper by implementing 10+ additional modules — JWT authentication, expiry with auto-cleanup, one-time downloads, group sharing, access revocation, AI assistant integration, and a complete admin panel — making it a production-ready application.
                    </p>
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        {['MERN Stack', 'AES-256', 'JWT Auth', 'Cloud Storage', 'AI Powered', 'Full Audit Trail'].map((tag, i) => (
                            <span key={i} style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', color: '#a5b4fc', padding: '6px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: '600' }}>{tag}</span>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── CONTACT ── */}
            <div id="contact" style={{ padding: '100px 48px', textAlign: 'center' }}>
                <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                    <h2 style={{ color: 'white', fontSize: '38px', fontWeight: '900', margin: '0 0 16px 0', letterSpacing: '-0.5px' }}>Get In Touch</h2>
                    <p style={{ color: '#64748b', fontSize: '16px', lineHeight: 1.8, margin: '0 0 40px 0' }}>
                        Have questions about Encrova? Want to learn more about how it works? We are here to help.
                    </p>
                    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '36px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <input style={{ width: '100%', boxSizing: 'border-box', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '12px', padding: '13px 16px', color: 'white', fontSize: '14px', outline: 'none' }} placeholder="Your Name" />
                            <input style={{ width: '100%', boxSizing: 'border-box', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '12px', padding: '13px 16px', color: 'white', fontSize: '14px', outline: 'none' }} placeholder="Your Email" />
                            <textarea style={{ width: '100%', boxSizing: 'border-box', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '12px', padding: '13px 16px', color: 'white', fontSize: '14px', outline: 'none', resize: 'vertical', minHeight: '100px' }} placeholder="Your Message" />
                            <button style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)', border: 'none', borderRadius: '12px', padding: '14px', color: 'white', fontSize: '15px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 20px rgba(59,130,246,0.35)' }}>
                                Send Message
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── FOOTER ── */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '40px 48px' }}>
                <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '28px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '16px', height: '16px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                            </div>
                            <span style={{ color: 'white', fontWeight: '800', fontSize: '16px' }}>Encrova</span>
                        </div>
                        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                            {navLinks.map((link, i) => (
                                <button key={i} onClick={() => scrollTo(link.id)} style={{ background: 'none', border: 'none', color: '#475569', fontSize: '13px', cursor: 'pointer' }}
                                    onMouseEnter={e => e.currentTarget.style.color = '#94a3b8'}
                                    onMouseLeave={e => e.currentTarget.style.color = '#475569'}>
                                    {link.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                        <p style={{ color: '#334155', fontSize: '13px', margin: 0 }}>
                            Secure Cloud-Based File Sharing System using Cyber Security Techniques
                        </p>
                        <p style={{ color: '#1e293b', fontSize: '13px', margin: 0 }}>
                            Built with MERN Stack · AES-256 · JWT · Cloudinary
                        </p>
                    </div>
                </div>
            </div>

        </div>
    )
}

export default LandingPage