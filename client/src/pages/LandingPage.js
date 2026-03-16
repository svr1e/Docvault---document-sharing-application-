import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Layers, Shield, Zap, Users, Lock, FileText, ChevronDown } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();
  const heroRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const hero = heroRef.current;
      if (hero) {
        const scrolled = window.scrollY;
        hero.style.transform = `translateY(${scrolled * 0.3}px)`;
        hero.style.opacity = 1 - scrolled / 600;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    {
      icon: <Zap size={20} />,
      title: 'Instant Rooms',
      desc: 'Create a shared space in seconds. Get a unique 6-character code to share with your team.',
      color: '#ff9f0a',
    },
    {
      icon: <Shield size={20} />,
      title: 'Secure Access',
      desc: 'JWT-authenticated sessions ensure only invited members can access your documents.',
      color: '#30d158',
    },
    {
      icon: <Users size={20} />,
      title: 'Team Collaboration',
      desc: 'Invite unlimited collaborators to your rooms. Everyone stays in sync.',
      color: '#0a84ff',
    },
    {
      icon: <Lock size={20} />,
      title: 'Private Vaults',
      desc: 'Your documents stay private until you share the room code. Full control, always.',
      color: '#bf5af2',
    },
    {
      icon: <FileText size={20} />,
      title: 'Any File Type',
      desc: 'PDFs, Word docs, spreadsheets, images — upload anything up to 50MB.',
      color: '#5ac8fa',
    },
    {
      icon: <Layers size={20} />,
      title: 'Organized Spaces',
      desc: 'Tag, describe, and organize documents within rooms for easy discovery.',
      color: '#ff375f',
    },
  ];

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      {/* Navbar */}
      <nav style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        padding: '0 40px',
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'rgba(10,10,15,0.6)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32,
            height: 32,
            borderRadius: 9,
            background: 'linear-gradient(135deg, #0a84ff, #bf5af2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 16px rgba(10, 132, 255, 0.35)',
          }}>
            <Layers size={16} color="white" />
          </div>
          <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.03em', color: 'rgba(255,255,255,0.92)' }}>
            DocVault
          </span>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={() => navigate('/auth')}
            className="btn-secondary"
            style={{ padding: '9px 20px', fontSize: 14 }}
          >
            Sign In
          </button>
          <button
            onClick={() => navigate('/auth?tab=register')}
            className="btn-primary"
            style={{ padding: '9px 20px', fontSize: 14 }}
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '120px 24px 80px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div ref={heroRef}>
          {/* Badge */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 16px',
            borderRadius: 100,
            background: 'rgba(10, 132, 255, 0.1)',
            border: '1px solid rgba(10, 132, 255, 0.25)',
            marginBottom: 32,
            animation: 'fadeIn 0.6s ease forwards',
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#0a84ff', boxShadow: '0 0 8px #0a84ff' }} />
            <span style={{ fontSize: 13, fontWeight: 600, color: '#5ac8fa', letterSpacing: '0.02em' }}>
              Document Collaboration, Reimagined
            </span>
          </div>

          {/* Headline */}
          <h1 style={{
            fontSize: 'clamp(48px, 8vw, 88px)',
            fontWeight: 800,
            letterSpacing: '-0.04em',
            lineHeight: 1.05,
            marginBottom: 24,
            animation: 'fadeIn 0.6s 0.1s ease forwards',
            opacity: 0,
            maxWidth: 900,
          }}>
            <span style={{ color: 'rgba(255,255,255,0.95)' }}>Share docs with</span>
            <br />
            <span style={{
              background: 'linear-gradient(135deg, #0a84ff 0%, #bf5af2 50%, #5ac8fa 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              a single code.
            </span>
          </h1>

          {/* Subtext */}
          <p style={{
            fontSize: 'clamp(16px, 2.5vw, 21px)',
            color: 'rgba(255,255,255,0.5)',
            maxWidth: 600,
            margin: '0 auto 48px',
            lineHeight: 1.6,
            fontWeight: 400,
            letterSpacing: '-0.01em',
            animation: 'fadeIn 0.6s 0.2s ease forwards',
            opacity: 0,
          }}>
            Create private rooms, upload your documents, and share a 6-digit code.
            Your team joins instantly — no email chains, no hassle.
          </p>

          {/* CTAs */}
          <div style={{
            display: 'flex',
            gap: 16,
            justifyContent: 'center',
            flexWrap: 'wrap',
            animation: 'fadeIn 0.6s 0.3s ease forwards',
            opacity: 0,
          }}>
            <button
              onClick={() => navigate('/auth?tab=register')}
              className="btn-primary"
              style={{ padding: '15px 32px', fontSize: 16, borderRadius: 14 }}
            >
              Start for Free
              <ArrowRight size={18} />
            </button>
            <button
              onClick={() => navigate('/auth')}
              className="btn-secondary"
              style={{ padding: '15px 32px', fontSize: 16, borderRadius: 14 }}
            >
              Sign In
            </button>
          </div>
        </div>

        {/* Floating cards preview */}
        <div style={{
          position: 'relative',
          marginTop: 80,
          width: '100%',
          maxWidth: 760,
          animation: 'fadeIn 0.8s 0.4s ease forwards',
          opacity: 0,
        }}>
          <div style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 24,
            backdropFilter: 'blur(20px)',
            padding: '32px',
            position: 'relative',
            overflow: 'hidden',
          }}>
            {/* Room code display */}
            <div style={{ marginBottom: 24, textAlign: 'left' }}>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginBottom: 8, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>
                Room Code
              </p>
              <div style={{
                display: 'inline-flex',
                gap: 8,
              }}>
                {'XK7P2Q'.split('').map((char, i) => (
                  <div key={i} style={{
                    width: 44,
                    height: 52,
                    borderRadius: 10,
                    background: 'rgba(10, 132, 255, 0.1)',
                    border: '1px solid rgba(10, 132, 255, 0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 22,
                    fontWeight: 800,
                    color: '#5ac8fa',
                    letterSpacing: 0,
                    fontFamily: 'monospace',
                  }}>
                    {char}
                  </div>
                ))}
              </div>
            </div>

            {/* File list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { name: 'Q4 Financial Report.pdf', size: '2.4 MB', type: 'pdf', color: '#ff6b6b' },
                { name: 'Product Roadmap.docx', size: '890 KB', type: 'word', color: '#4dabf7' },
                { name: 'Team Photos.zip', size: '18.2 MB', type: 'zip', color: '#69db7c' },
              ].map((file, i) => (
                <div key={i} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '12px 16px',
                  borderRadius: 12,
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}>
                  <div style={{
                    width: 36,
                    height: 36,
                    borderRadius: 9,
                    background: `${file.color}18`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <FileText size={16} color={file.color} />
                  </div>
                  <div style={{ flex: 1, textAlign: 'left' }}>
                    <p style={{ fontSize: 14, fontWeight: 500, color: 'rgba(255,255,255,0.8)', marginBottom: 2 }}>
                      {file.name}
                    </p>
                    <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>{file.size}</p>
                  </div>
                  <div style={{
                    padding: '5px 12px',
                    borderRadius: 8,
                    background: 'rgba(10, 132, 255, 0.1)',
                    border: '1px solid rgba(10, 132, 255, 0.2)',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#0a84ff',
                  }}>
                    Download
                  </div>
                </div>
              ))}
            </div>

            {/* Glow */}
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(ellipse at 50% 0%, rgba(10, 132, 255, 0.08) 0%, transparent 70%)',
              pointerEvents: 'none',
            }} />
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{
          position: 'absolute',
          bottom: 32,
          left: '50%',
          transform: 'translateX(-50%)',
          animation: 'float 2s ease-in-out infinite',
          opacity: 0.4,
        }}>
          <ChevronDown size={24} color="white" />
        </div>
      </section>

      {/* Features */}
      <section style={{
        padding: '100px 24px',
        maxWidth: 1100,
        margin: '0 auto',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#0a84ff', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 16 }}>
            Features
          </p>
          <h2 style={{
            fontSize: 'clamp(32px, 5vw, 52px)',
            fontWeight: 800,
            letterSpacing: '-0.04em',
            color: 'rgba(255,255,255,0.92)',
            marginBottom: 16,
          }}>
            Everything your team needs
          </h2>
          <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.45)', maxWidth: 480, margin: '0 auto' }}>
            Built for seamless document sharing — fast, secure, and beautifully simple.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: 20,
        }}>
          {features.map((f, i) => (
            <div key={i} style={{
              padding: '28px',
              borderRadius: 20,
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.07)',
              backdropFilter: 'blur(16px)',
              transition: 'all 0.3s ease',
              cursor: 'default',
            }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.055)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)';
                e.currentTarget.style.transform = 'translateY(-4px)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: `${f.color}18`,
                border: `1px solid ${f.color}30`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 20,
                color: f.color,
              }}>
                {f.icon}
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: 'rgba(255,255,255,0.9)', marginBottom: 10, letterSpacing: '-0.02em' }}>
                {f.title}
              </h3>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', lineHeight: 1.7 }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA section */}
      <section style={{ padding: '80px 24px 120px', textAlign: 'center' }}>
        <div style={{
          maxWidth: 600,
          margin: '0 auto',
          padding: '60px 40px',
          borderRadius: 28,
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          backdropFilter: 'blur(20px)',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at 50% 0%, rgba(10, 132, 255, 0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />
          <h2 style={{
            fontSize: 'clamp(28px, 4vw, 40px)',
            fontWeight: 800,
            letterSpacing: '-0.04em',
            color: 'rgba(255,255,255,0.92)',
            marginBottom: 16,
          }}>
            Ready to share smarter?
          </h2>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.45)', marginBottom: 36 }}>
            Create your first room in under 30 seconds.
          </p>
          <button
            onClick={() => navigate('/auth?tab=register')}
            className="btn-primary"
            style={{ padding: '15px 40px', fontSize: 16, borderRadius: 14 }}
          >
            Create Your Free Account
            <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        padding: '24px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        color: 'rgba(255,255,255,0.25)',
        fontSize: 13,
      }}>
        © 2024 DocVault. Built with ❤️ using the MERN Stack.
      </footer>
    </div>
  );
};

export default LandingPage;
