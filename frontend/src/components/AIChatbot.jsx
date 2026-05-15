import { useState, useRef, useEffect } from 'react'
import axios from '../api/axios'

const AIChatbot = () => {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: 'Hello! I am your Encrova AI assistant. Ask me anything about file sharing, security features, or how to use the platform! 🔒'
        }
    ])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const messagesEndRef = useRef(null)

    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
        }
    }, [messages, isOpen])

    const sendMessage = async () => {
        if (!input.trim() || loading) return

        const userMessage = input.trim()
        setInput('')
        setMessages(prev => [...prev, { role: 'user', content: userMessage }])
        setLoading(true)

        try {
            // ✅ FIXED — Groq format (role + content), NOT Gemini format (role + parts)
            const history = messages.slice(1).map(m => ({
                role: m.role === 'assistant' ? 'assistant' : 'user',
                content: m.content
            }))

            const res = await axios.post('/ai/chat', {
                message: userMessage,
                history
            })

            setMessages(prev => [...prev, {
                role: 'assistant',
                content: res.data.response
            }])
        } catch (err) {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: 'Sorry, I could not process that. Please try again.'
            }])
        } finally {
            setLoading(false)
        }
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            sendMessage()
        }
    }

    const suggestedQuestions = [
        'How do I share a file?',
        'What is AES-256 encryption?',
        'How does one-time download work?',
        'How to revoke file access?'
    ]

    return (
        <>
            {/* Chat Window */}
            {isOpen && (
                <div style={{
                    position: 'fixed', bottom: '90px', right: '24px',
                    width: '360px', height: '500px',
                    background: 'rgba(15,23,42,0.98)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(99,102,241,0.3)',
                    borderRadius: '20px',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
                    display: 'flex', flexDirection: 'column',
                    zIndex: 1000,
                    overflow: 'hidden'
                }}>
                    {/* Header */}
                    <div style={{
                        background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                        padding: '16px 20px',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '32px', height: '32px', background: 'rgba(255,255,255,0.2)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>
                                🤖
                            </div>
                            <div>
                                <p style={{ color: 'white', fontWeight: '700', fontSize: '14px', margin: 0 }}>Encrova AI</p>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <div style={{ width: '6px', height: '6px', background: '#4ade80', borderRadius: '50%' }} />
                                    <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '11px', margin: 0 }}>Online</p>
                                </div>
                            </div>
                        </div>
                        <button onClick={() => setIsOpen(false)} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '8px', width: '28px', height: '28px', color: 'white', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            ✕
                        </button>
                    </div>

                    {/* Messages */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {messages.map((msg, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                                <div style={{
                                    maxWidth: '80%',
                                    background: msg.role === 'user'
                                        ? 'linear-gradient(135deg, #3b82f6, #6366f1)'
                                        : 'rgba(255,255,255,0.06)',
                                    border: msg.role === 'user'
                                        ? 'none'
                                        : '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: msg.role === 'user'
                                        ? '16px 16px 4px 16px'
                                        : '16px 16px 16px 4px',
                                    padding: '10px 14px'
                                }}>
                                    <p style={{ color: 'white', fontSize: '13px', margin: 0, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                                        {msg.content}
                                    </p>
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                                <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px 16px 16px 4px', padding: '10px 16px' }}>
                                    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                                        {[0, 1, 2].map(i => (
                                            <div key={i} style={{ width: '6px', height: '6px', background: '#6366f1', borderRadius: '50%', animation: `bounce 1s infinite ${i * 0.2}s` }} />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Suggested questions — show only at start */}
                        {messages.length === 1 && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px' }}>
                                <p style={{ color: '#475569', fontSize: '11px', margin: 0 }}>Suggested questions:</p>
                                {suggestedQuestions.map((q, i) => (
                                    <button key={i} onClick={() => setInput(q)} style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '10px', padding: '8px 12px', color: '#a5b4fc', fontSize: '12px', cursor: 'pointer', textAlign: 'left' }}>
                                        {q}
                                    </button>
                                ))}
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', gap: '8px' }}>
                        <input
                            type="text"
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask anything..."
                            disabled={loading}
                            style={{ flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', padding: '10px 14px', color: 'white', fontSize: '13px', outline: 'none' }}
                        />
                        <button
                            onClick={sendMessage}
                            disabled={loading || !input.trim()}
                            style={{ width: '38px', height: '38px', background: loading || !input.trim() ? 'rgba(99,102,241,0.3)' : 'linear-gradient(135deg, #3b82f6, #6366f1)', border: 'none', borderRadius: '10px', cursor: loading || !input.trim() ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '16px', height: '16px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}

            {/* Floating Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    position: 'fixed', bottom: '24px', right: '24px',
                    width: '56px', height: '56px',
                    background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                    border: 'none', borderRadius: '50%',
                    cursor: 'pointer',
                    boxShadow: '0 8px 25px rgba(59,130,246,0.5)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '22px', zIndex: 1000,
                    transition: 'transform 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                title="AI Assistant"
            >
                {isOpen ? '✕' : '🤖'}
            </button>

            <style>{`
                @keyframes bounce {
                    0%, 60%, 100% { transform: translateY(0) }
                    30% { transform: translateY(-6px) }
                }
            `}</style>
        </>
    )
}

export default AIChatbot