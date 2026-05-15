import { useNavigate } from 'react-router-dom'

const NotFound = () => {
    const navigate = useNavigate()

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            position: 'relative'
        }}>
            <div style={{ position: 'fixed', top: '10%', left: '10%', width: '300px', height: '300px', background: 'rgba(59,130,246,0.07)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />
            <div style={{ position: 'fixed', bottom: '10%', right: '10%', width: '350px', height: '350px', background: 'rgba(99,102,241,0.07)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

            <div style={{ textAlign: 'center', position: 'relative', zIndex: 10, padding: '20px' }}>
                <div style={{
                    background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '28px', padding: '52px 48px',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
                    maxWidth: '400px'
                }}>
                    <div style={{ width: '72px', height: '72px', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', boxShadow: '0 0 30px rgba(59,130,246,0.4)' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '32px', height: '32px', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>

                    <p style={{ color: '#3b82f6', fontSize: '72px', fontWeight: '900', margin: '0 0 8px 0', lineHeight: 1, background: 'linear-gradient(135deg, #3b82f6, #6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        404
                    </p>
                    <h2 style={{ color: 'white', fontSize: '20px', fontWeight: '800', margin: '0 0 8px 0' }}>Page Not Found</h2>
                    <p style={{ color: '#475569', fontSize: '14px', margin: '0 0 28px 0' }}>
                        The page you are looking for does not exist or has been moved.
                    </p>

                    <button
                        onClick={() => navigate('/dashboard')}
                        style={{
                            width: '100%',
                            background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                            border: 'none', borderRadius: '14px',
                            padding: '14px', color: 'white',
                            fontSize: '15px', fontWeight: '700',
                            cursor: 'pointer',
                            boxShadow: '0 4px 20px rgba(59,130,246,0.4)'
                        }}
                    >
                        Go to Dashboard
                    </button>
                </div>
            </div>
        </div>
    )
}

export default NotFound
