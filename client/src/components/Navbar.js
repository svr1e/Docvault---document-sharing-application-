import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, LayoutDashboard, Menu, X, Layers } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 100,
      padding: '0 24px',
      height: 64,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      background: 'rgba(10, 10, 15, 0.7)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
    }}>
      {/* Logo */}
      <button
        onClick={() => navigate(user ? '/dashboard' : '/')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: 0,
        }}
      >
        <div style={{
          width: 32,
          height: 32,
          borderRadius: 9,
          background: 'linear-gradient(135deg, #0a84ff, #bf5af2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 16px rgba(10, 132, 255, 0.3)',
        }}>
          <Layers size={16} color="white" />
        </div>
        <span style={{
          fontSize: 17,
          fontWeight: 700,
          color: 'rgba(255,255,255,0.92)',
          letterSpacing: '-0.03em',
        }}>
          DocVault
        </span>
      </button>

      {/* Desktop nav */}
      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="desktop-nav">
          <NavLink
            onClick={() => navigate('/dashboard')}
            active={location.pathname === '/dashboard'}
            icon={<LayoutDashboard size={15} />}
            label="Dashboard"
          />
          <NavLink
            onClick={() => navigate('/profile')}
            active={location.pathname === '/profile'}
            icon={<User size={15} />}
            label="Profile"
          />
          {/* Avatar */}
          <div style={{
            width: 34,
            height: 34,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #0a84ff, #bf5af2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 12,
            fontWeight: 700,
            color: 'white',
            marginLeft: 8,
            border: '2px solid rgba(255,255,255,0.1)',
            cursor: 'pointer',
          }}
            onClick={() => navigate('/profile')}
          >
            {getInitials(user.name)}
          </div>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              borderRadius: 9,
              border: '1px solid rgba(255,55,95,0.3)',
              background: 'rgba(255,55,95,0.08)',
              color: '#ff375f',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              marginLeft: 4,
            }}
            onMouseEnter={e => e.target.style.background = 'rgba(255,55,95,0.16)'}
            onMouseLeave={e => e.target.style.background = 'rgba(255,55,95,0.08)'}
          >
            <LogOut size={13} />
            Sign Out
          </button>
        </div>
      )}

      {/* Mobile menu button */}
      {user && (
        <button
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            background: 'none',
            border: 'none',
            color: 'rgba(255,255,255,0.7)',
            cursor: 'pointer',
            padding: 8,
            display: 'none',
          }}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      )}

      {/* Mobile dropdown */}
      {menuOpen && user && (
        <div style={{
          position: 'fixed',
          top: 64,
          left: 0,
          right: 0,
          background: 'rgba(15, 15, 22, 0.97)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          padding: '16px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          zIndex: 99,
        }}>
          <MobileNavLink
            onClick={() => { navigate('/dashboard'); setMenuOpen(false); }}
            icon={<LayoutDashboard size={16} />}
            label="Dashboard"
          />
          <MobileNavLink
            onClick={() => { navigate('/profile'); setMenuOpen(false); }}
            icon={<User size={16} />}
            label="Profile"
          />
          <MobileNavLink
            onClick={handleLogout}
            icon={<LogOut size={16} />}
            label="Sign Out"
            danger
          />
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </nav>
  );
};

const NavLink = ({ onClick, active, icon, label }) => (
  <button
    onClick={onClick}
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      padding: '7px 14px',
      borderRadius: 9,
      border: 'none',
      background: active ? 'rgba(255,255,255,0.08)' : 'none',
      color: active ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.5)',
      fontSize: 13,
      fontWeight: 500,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    }}
    onMouseEnter={e => !active && (e.currentTarget.style.color = 'rgba(255,255,255,0.8)')}
    onMouseLeave={e => !active && (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}
  >
    {icon}{label}
  </button>
);

const MobileNavLink = ({ onClick, icon, label, danger }) => (
  <button
    onClick={onClick}
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '14px 16px',
      borderRadius: 12,
      border: 'none',
      background: danger ? 'rgba(255,55,95,0.08)' : 'rgba(255,255,255,0.04)',
      color: danger ? '#ff375f' : 'rgba(255,255,255,0.8)',
      fontSize: 15,
      fontWeight: 500,
      cursor: 'pointer',
      width: '100%',
      textAlign: 'left',
    }}
  >
    {icon}{label}
  </button>
);

export default Navbar;
