import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { User, Mail, Calendar, Edit3, Check, X, ArrowLeft, Crown, Users, FileText, LogOut } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  const getInitials = (n) => n?.split(' ').map(c => c[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const handleSave = async () => {
    if (!name.trim()) return toast.error('Name cannot be empty');
    setSaving(true);
    try {
      const { data } = await axios.put('/api/auth/profile', { name });
      updateUser(data.user);
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const stats = [
    { label: 'Rooms Created', value: user?.createdRooms?.length || 0, icon: <Crown size={16} color="#ff9f0a" />, color: '#ff9f0a' },
    { label: 'Rooms Joined', value: user?.joinedRooms?.length || 0, icon: <Users size={16} color="#5ac8fa" />, color: '#5ac8fa' },
    { label: 'Total Rooms', value: (user?.createdRooms?.length || 0) + (user?.joinedRooms?.length || 0), icon: <FileText size={16} color="#bf5af2" />, color: '#bf5af2' },
  ];

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      <Navbar />

      <div style={{ paddingTop: 64 }}>
        <div style={{ maxWidth: 680, margin: '0 auto', padding: '48px 24px' }}>

          <button
            onClick={() => navigate('/dashboard')}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)',
              cursor: 'pointer', fontSize: 14, fontWeight: 500, marginBottom: 36,
              padding: 0, transition: 'color 0.2s', fontFamily: 'inherit',
            }}
            onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.8)'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>

          <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.04em', color: 'rgba(255,255,255,0.92)', marginBottom: 32 }}>
            Profile
          </h1>

          {/* Avatar + name section */}
          <div style={{
            padding: '32px',
            borderRadius: 24,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            marginBottom: 20,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28, flexWrap: 'wrap' }}>
              <div style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #0a84ff, #bf5af2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 26,
                fontWeight: 800,
                color: 'white',
                boxShadow: '0 8px 32px rgba(10, 132, 255, 0.35)',
                border: '3px solid rgba(255,255,255,0.1)',
              }}>
                {getInitials(user?.name)}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 22, fontWeight: 800, color: 'rgba(255,255,255,0.9)', letterSpacing: '-0.03em' }}>
                  {user?.name}
                </p>
                <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>{user?.email}</p>
              </div>
            </div>

            {/* Fields */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <InfoRow icon={<User size={15} />} label="Display Name">
                {editing ? (
                  <div style={{ display: 'flex', gap: 8, flex: 1 }}>
                    <input
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="input-field"
                      style={{ flex: 1, padding: '10px 14px', fontSize: 14 }}
                      autoFocus
                    />
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        width: 38, height: 38, borderRadius: 10, border: 'none',
                        background: '#30d158', color: 'white', cursor: 'pointer',
                        flexShrink: 0, fontFamily: 'inherit',
                      }}
                    >
                      {saving ? <div className="spinner" style={{ width: 14, height: 14 }} /> : <Check size={15} />}
                    </button>
                    <button
                      onClick={() => { setEditing(false); setName(user?.name || ''); }}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        width: 38, height: 38, borderRadius: 10,
                        border: '1px solid rgba(255,255,255,0.12)',
                        background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)',
                        cursor: 'pointer', flexShrink: 0, fontFamily: 'inherit',
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                    <span style={{ fontSize: 15, color: 'rgba(255,255,255,0.8)', flex: 1 }}>{user?.name}</span>
                    <button
                      onClick={() => setEditing(true)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        padding: '6px 12px', borderRadius: 8,
                        border: '1px solid rgba(255,255,255,0.1)',
                        background: 'rgba(255,255,255,0.05)',
                        color: 'rgba(255,255,255,0.5)', fontSize: 12, fontWeight: 600,
                        cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit',
                      }}
                      onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.8)'}
                      onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
                    >
                      <Edit3 size={11} /> Edit
                    </button>
                  </div>
                )}
              </InfoRow>

              <InfoRow icon={<Mail size={15} />} label="Email">
                <span style={{ fontSize: 15, color: 'rgba(255,255,255,0.8)' }}>{user?.email}</span>
              </InfoRow>

              <InfoRow icon={<Calendar size={15} />} label="Member Since">
                <span style={{ fontSize: 15, color: 'rgba(255,255,255,0.8)' }}>
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}
                </span>
              </InfoRow>
            </div>
          </div>

          {/* Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 12,
            marginBottom: 20,
          }}>
            {stats.map((s, i) => (
              <div key={i} style={{
                padding: '20px',
                borderRadius: 16,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
                textAlign: 'center',
              }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>{s.icon}</div>
                <p style={{ fontSize: 28, fontWeight: 800, color: s.color, letterSpacing: '-0.03em', marginBottom: 4 }}>
                  {s.value}
                </p>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', fontWeight: 500 }}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Sign out */}
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="btn-danger"
            style={{ width: '100%', padding: '14px', fontSize: 15, borderRadius: 16, justifyContent: 'center' }}
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

const InfoRow = ({ icon, label, children }) => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '14px 16px',
    borderRadius: 12,
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.06)',
  }}>
    <div style={{ color: 'rgba(255,255,255,0.3)', display: 'flex', flexShrink: 0 }}>{icon}</div>
    <div style={{ width: 100, flexShrink: 0 }}>
      <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
        {label}
      </span>
    </div>
    <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>{children}</div>
  </div>
);

export default ProfilePage;
