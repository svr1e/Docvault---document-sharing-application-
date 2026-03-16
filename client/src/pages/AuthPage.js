import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { signInWithGoogle } from '../firebase';
import { Eye, EyeOff, Layers, Mail, Lock, User, ArrowRight, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const AuthPage = () => {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get('tab') === 'register' ? 'register' : 'login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, register, googleLogin } = useAuth();
  const navigate = useNavigate();
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setError('');
    try {
      const result = await signInWithGoogle();
      const idToken = await result.user.getIdToken();
      await googleLogin(idToken);
      toast.success(`Welcome, ${result.user.displayName}! 🎉`);
      navigate('/dashboard');
    } catch (err) {
      console.error('Google sign-in error:', err);
      if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
        // User closed the popup, do nothing
      } else if (err.code === 'auth/popup-blocked') {
        setError('Popup was blocked by the browser. Please allow popups for this site.');
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('Google sign-in is not enabled. Please contact the administrator.');
      } else if (err.response?.data?.message) {
        // Server-side error
        setError(err.response.data.message);
      } else if (err.code) {
        // Firebase specific error
        setError(`Firebase error: ${err.code} — ${err.message}`);
      } else {
        setError('Google sign-in failed: ' + (err.message || 'Unknown error'));
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  useEffect(() => {
    setError('');
    setForm({ name: '', email: '', password: '' });
  }, [tab]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (tab === 'register') {
        if (!form.name || !form.email || !form.password) {
          setError('Please fill in all fields');
          setLoading(false);
          return;
        }
        if (form.password.length < 6) {
          setError('Password must be at least 6 characters');
          setLoading(false);
          return;
        }
        await register(form.name, form.email, form.password);
        toast.success('Welcome to DocVault! 🎉');
      } else {
        await login(form.email, form.password);
        toast.success('Welcome back!');
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      position: 'relative',
      zIndex: 1,
    }}>
      <div style={{
        width: '100%',
        maxWidth: 440,
        animation: 'scaleIn 0.4s ease forwards',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: 'linear-gradient(135deg, #0a84ff, #bf5af2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            boxShadow: '0 8px 32px rgba(10, 132, 255, 0.35)',
          }}>
            <Layers size={26} color="white" />
          </div>
          <h1 style={{
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: '-0.04em',
            color: 'rgba(255,255,255,0.92)',
            marginBottom: 6,
          }}>
            {tab === 'login' ? 'Welcome back' : 'Create account'}
          </h1>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.4)' }}>
            {tab === 'login' ? 'Sign in to your DocVault account' : 'Start sharing documents instantly'}
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.09)',
          borderRadius: 24,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          overflow: 'hidden',
        }}>
          {/* Tab switcher */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
          }}>
            {['login', 'register'].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  padding: '18px',
                  border: 'none',
                  background: tab === t ? 'rgba(10, 132, 255, 0.08)' : 'none',
                  color: tab === t ? '#0a84ff' : 'rgba(255,255,255,0.4)',
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  borderBottom: tab === t ? '2px solid #0a84ff' : '2px solid transparent',
                  letterSpacing: '-0.01em',
                  fontFamily: 'inherit',
                }}
              >
                {t === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <div style={{ padding: '32px' }}>
            {error && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 16px',
                borderRadius: 12,
                background: 'rgba(255, 55, 95, 0.1)',
                border: '1px solid rgba(255, 55, 95, 0.25)',
                marginBottom: 24,
                animation: 'scaleIn 0.3s ease',
              }}>
                <AlertCircle size={16} color="#ff375f" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: 14, color: '#ff375f', fontWeight: 500 }}>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {tab === 'register' && (
                <InputField
                  icon={<User size={16} />}
                  type="text"
                  placeholder="Full Name"
                  value={form.name}
                  onChange={v => setForm(f => ({ ...f, name: v }))}
                />
              )}
              <InputField
                icon={<Mail size={16} />}
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={v => setForm(f => ({ ...f, email: v }))}
              />
              <InputField
                icon={<Lock size={16} />}
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={form.password}
                onChange={v => setForm(f => ({ ...f, password: v }))}
                rightEl={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', padding: 4, display: 'flex' }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                }
              />

              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
                style={{ marginTop: 8, padding: '15px', fontSize: 15, borderRadius: 12, width: '100%' }}
              >
                {loading ? (
                  <div className="spinner" />
                ) : (
                  <>
                    {tab === 'login' ? 'Sign In' : 'Create Account'}
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              margin: '20px 0',
            }}>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', fontWeight: 500 }}>or continue with</span>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
            </div>

            {/* Google Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleLoading || loading}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                padding: '13px',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.12)',
                background: googleLoading ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.06)',
                color: 'rgba(255,255,255,0.85)',
                fontSize: 15,
                fontWeight: 600,
                cursor: googleLoading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease',
                fontFamily: 'inherit',
                opacity: googleLoading ? 0.7 : 1,
              }}
              onMouseEnter={e => { if (!googleLoading) e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = googleLoading ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.06)'; }}
            >
              {googleLoading ? (
                <div className="spinner" style={{ width: 18, height: 18 }} />
              ) : (
                <svg width="18" height="18" viewBox="0 0 48 48">
                  <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.3 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1L37.5 9.5C34.1 6.4 29.3 4.5 24 4.5 12.7 4.5 3.5 13.7 3.5 25S12.7 45.5 24 45.5C35.3 45.5 44 37 44 25.5c0-1.9-.2-3.7-.4-5.5z" />
                  <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 15.1 18.9 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.6-5.6C34.1 6.4 29.3 4.5 24 4.5c-7.6 0-14.2 4.4-17.7 10.2z" />
                  <path fill="#4CAF50" d="M24 45.5c5.2 0 9.9-1.9 13.4-5l-6.2-5.2C29.3 37 26.8 38 24 38c-5.3 0-9.7-3.6-11.3-8.6l-6.6 5.1C9.8 41 16.4 45.5 24 45.5z" />
                  <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.9 2.6-2.7 4.8-5 6.3l6.2 5.2C40.6 35.9 44 31 44 25.5c0-1.9-.2-3.7-.4-5.5z" />
                </svg>
              )}
              {googleLoading ? 'Signing in...' : 'Continue with Google'}
            </button>

            <p style={{
              textAlign: 'center',
              marginTop: 24,
              fontSize: 14,
              color: 'rgba(255,255,255,0.35)',
            }}>
              {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button
                onClick={() => setTab(tab === 'login' ? 'register' : 'login')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#0a84ff',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: 14,
                  fontFamily: 'inherit',
                }}
              >
                {tab === 'login' ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>
        </div>

        {/* Back to home */}
        <p style={{ textAlign: 'center', marginTop: 24 }}>
          <button
            onClick={() => navigate('/')}
            style={{
              background: 'none',
              border: 'none',
              color: 'rgba(255,255,255,0.3)',
              cursor: 'pointer',
              fontSize: 14,
              fontFamily: 'inherit',
              transition: 'color 0.2s',
            }}
            onMouseEnter={e => e.target.style.color = 'rgba(255,255,255,0.6)'}
            onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.3)'}
          >
            ← Back to home
          </button>
        </p>
      </div>
    </div>
  );
};

const InputField = ({ icon, type, placeholder, value, onChange, rightEl }) => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '0 16px',
    borderRadius: 12,
    border: '1px solid rgba(255,255,255,0.09)',
    background: 'rgba(255,255,255,0.04)',
    transition: 'all 0.2s ease',
  }}
    onFocus={e => {
      e.currentTarget.style.borderColor = 'rgba(10, 132, 255, 0.5)';
      e.currentTarget.style.boxShadow = '0 0 0 3px rgba(10, 132, 255, 0.1)';
      e.currentTarget.style.background = 'rgba(10, 132, 255, 0.04)';
    }}
    onBlur={e => {
      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.09)';
      e.currentTarget.style.boxShadow = 'none';
      e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
    }}
  >
    <span style={{ color: 'rgba(255,255,255,0.3)', display: 'flex', flexShrink: 0 }}>{icon}</span>
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        flex: 1,
        padding: '14px 0',
        border: 'none',
        background: 'transparent',
        color: 'rgba(255,255,255,0.9)',
        fontSize: 15,
        outline: 'none',
        fontFamily: 'inherit',
      }}
    />
    {rightEl}
  </div>
);

export default AuthPage;
