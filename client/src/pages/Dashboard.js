import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Plus, Hash, FolderOpen, Users, FileText, ArrowRight,
  X, Crown, Clock, ChevronRight, Sparkles
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#0a84ff','#bf5af2','#30d158','#ff9f0a','#ff375f','#5ac8fa'];

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState({ created: [], joined: [] });
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // 'create' | 'join'
  const [createForm, setCreateForm] = useState({ name: '', description: '', color: '#0a84ff' });
  const [joinCode, setJoinCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchRooms = useCallback(async () => {
    try {
      const { data } = await axios.get('/api/rooms/my-rooms');
      setRooms({ created: data.createdRooms, joined: data.joinedRooms });
    } catch (err) {
      toast.error('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchRooms(); }, [fetchRooms]);

  const handleCreate = async () => {
    if (!createForm.name.trim()) return toast.error('Room name is required');
    setSubmitting(true);
    try {
      const { data } = await axios.post('/api/rooms/create', createForm);
      toast.success(`Room "${data.room.name}" created!`);
      setModal(null);
      setCreateForm({ name: '', description: '', color: '#0a84ff' });
      navigate(`/room/${data.room.code}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create room');
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoin = async () => {
    if (!joinCode.trim()) return toast.error('Enter a room code');
    setSubmitting(true);
    try {
      const { data } = await axios.post('/api/rooms/join', { code: joinCode.toUpperCase() });
      toast.success(data.message || 'Joined room!');
      setModal(null);
      setJoinCode('');
      navigate(`/room/${data.room.code}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Room not found');
    } finally {
      setSubmitting(false);
    }
  };

  const allRooms = [
    ...rooms.created.map(r => ({ ...r, isOwner: true })),
    ...rooms.joined.map(r => ({ ...r, isOwner: false })),
  ];

  const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      <Navbar />

      <div style={{ paddingTop: 64 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 24px' }}>

          {/* Welcome */}
          <div style={{ marginBottom: 48, animation: 'fadeIn 0.5s ease' }}>
            <h1 style={{
              fontSize: 'clamp(28px, 4vw, 42px)',
              fontWeight: 800,
              letterSpacing: '-0.04em',
              color: 'rgba(255,255,255,0.92)',
              marginBottom: 8,
            }}>
              Hey, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 16 }}>
              You have {allRooms.length} room{allRooms.length !== 1 ? 's' : ''}. What will you share today?
            </p>
          </div>

          {/* Action buttons */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 16,
            marginBottom: 56,
          }}>
            <ActionCard
              icon={<Plus size={22} />}
              title="Create Room"
              desc="Start a new shared space and generate a room code"
              color="#0a84ff"
              onClick={() => setModal('create')}
            />
            <ActionCard
              icon={<Hash size={22} />}
              title="Join Room"
              desc="Enter a code to access a shared document space"
              color="#bf5af2"
              onClick={() => setModal('join')}
            />
          </div>

          {/* Rooms */}
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
              <div className="spinner" style={{ width: 32, height: 32 }} />
            </div>
          ) : allRooms.length === 0 ? (
            <EmptyState onCreate={() => setModal('create')} onJoin={() => setModal('join')} />
          ) : (
            <>
              {rooms.created.length > 0 && (
                <RoomSection
                  title="My Rooms"
                  icon={<Crown size={15} color="#ff9f0a" />}
                  rooms={rooms.created}
                  isOwner={true}
                  navigate={navigate}
                  getInitials={getInitials}
                />
              )}
              {rooms.joined.length > 0 && (
                <RoomSection
                  title="Joined Rooms"
                  icon={<Users size={15} color="#5ac8fa" />}
                  rooms={rooms.joined}
                  isOwner={false}
                  navigate={navigate}
                  getInitials={getInitials}
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {modal === 'create' && (
        <Modal onClose={() => setModal(null)} title="Create a Room" icon={<Sparkles size={18} />} iconColor="#0a84ff">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <FormField label="Room Name *">
              <input
                className="input-field"
                placeholder="e.g. Q4 Design Assets"
                value={createForm.name}
                onChange={e => setCreateForm(f => ({ ...f, name: e.target.value }))}
                autoFocus
              />
            </FormField>
            <FormField label="Description">
              <textarea
                className="input-field"
                placeholder="What's in this room?"
                value={createForm.description}
                onChange={e => setCreateForm(f => ({ ...f, description: e.target.value }))}
                rows={3}
                style={{ resize: 'vertical', minHeight: 80 }}
              />
            </FormField>
            <FormField label="Room Color">
              <div style={{ display: 'flex', gap: 10 }}>
                {COLORS.map(c => (
                  <button
                    key={c}
                    onClick={() => setCreateForm(f => ({ ...f, color: c }))}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: c,
                      border: createForm.color === c ? '3px solid white' : '3px solid transparent',
                      cursor: 'pointer',
                      transition: 'transform 0.2s ease',
                      transform: createForm.color === c ? 'scale(1.2)' : 'scale(1)',
                    }}
                  />
                ))}
              </div>
            </FormField>
            <button
              onClick={handleCreate}
              disabled={submitting}
              className="btn-primary"
              style={{ marginTop: 8, padding: '14px', fontSize: 15 }}
            >
              {submitting ? <div className="spinner" /> : <><Plus size={16} /> Create Room</>}
            </button>
          </div>
        </Modal>
      )}

      {/* Join Modal */}
      {modal === 'join' && (
        <Modal onClose={() => setModal(null)} title="Join a Room" icon={<Hash size={18} />} iconColor="#bf5af2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', lineHeight: 1.6 }}>
              Enter the 6-character room code shared with you to access its documents.
            </p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} style={{
                  width: 48,
                  height: 56,
                  borderRadius: 10,
                  background: joinCode[i]
                    ? 'rgba(191, 90, 242, 0.1)'
                    : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${joinCode[i] ? 'rgba(191, 90, 242, 0.4)' : 'rgba(255,255,255,0.09)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  fontWeight: 800,
                  color: '#bf5af2',
                  fontFamily: 'monospace',
                }}>
                  {joinCode[i] || ''}
                </div>
              ))}
            </div>
            <input
              className="input-field"
              placeholder="Enter room code (e.g. XK7P2Q)"
              value={joinCode}
              onChange={e => setJoinCode(e.target.value.toUpperCase().slice(0, 6))}
              style={{ textAlign: 'center', letterSpacing: '0.2em', fontWeight: 700, fontSize: 18 }}
              maxLength={6}
              autoFocus
              onKeyDown={e => e.key === 'Enter' && handleJoin()}
            />
            <button
              onClick={handleJoin}
              disabled={submitting || joinCode.length < 6}
              className="btn-primary"
              style={{
                marginTop: 8,
                padding: '14px',
                fontSize: 15,
                background: 'linear-gradient(135deg, #bf5af2, #9b59b6)',
              }}
            >
              {submitting ? <div className="spinner" /> : <><ArrowRight size={16} /> Join Room</>}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};

const ActionCard = ({ icon, title, desc, color, onClick }) => (
  <button
    onClick={onClick}
    style={{
      padding: '28px',
      borderRadius: 20,
      background: 'rgba(255,255,255,0.04)',
      border: '1px solid rgba(255,255,255,0.08)',
      backdropFilter: 'blur(16px)',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      textAlign: 'left',
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
    }}
    onMouseEnter={e => {
      e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
      e.currentTarget.style.borderColor = `${color}40`;
      e.currentTarget.style.transform = 'translateY(-3px)';
      e.currentTarget.style.boxShadow = `0 12px 40px ${color}18`;
    }}
    onMouseLeave={e => {
      e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
      e.currentTarget.style.transform = 'none';
      e.currentTarget.style.boxShadow = 'none';
    }}
  >
    <div style={{
      width: 48,
      height: 48,
      borderRadius: 14,
      background: `${color}18`,
      border: `1px solid ${color}30`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color,
    }}>
      {icon}
    </div>
    <div>
      <h3 style={{ fontSize: 17, fontWeight: 700, color: 'rgba(255,255,255,0.9)', marginBottom: 6, letterSpacing: '-0.02em' }}>
        {title}
      </h3>
      <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>{desc}</p>
    </div>
    <div style={{ color, marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 600 }}>
      Get started <ChevronRight size={14} />
    </div>
  </button>
);

const RoomSection = ({ title, icon, rooms, isOwner, navigate, getInitials }) => (
  <div style={{ marginBottom: 40 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
      {icon}
      <h2 style={{ fontSize: 16, fontWeight: 700, color: 'rgba(255,255,255,0.7)', letterSpacing: '-0.01em' }}>
        {title}
      </h2>
      <span style={{
        fontSize: 11,
        fontWeight: 600,
        color: 'rgba(255,255,255,0.3)',
        background: 'rgba(255,255,255,0.07)',
        padding: '2px 8px',
        borderRadius: 100,
      }}>
        {rooms.length}
      </span>
    </div>
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
      gap: 16,
    }}>
      {rooms.map(room => (
        <RoomCard key={room._id} room={room} isOwner={isOwner} navigate={navigate} getInitials={getInitials} />
      ))}
    </div>
  </div>
);

const RoomCard = ({ room, isOwner, navigate, getInitials }) => {
  const docCount = room.documents?.length || 0;
  const memberCount = (room.members?.length || 0) + 1;

  return (
    <button
      onClick={() => navigate(`/room/${room.code}`)}
      style={{
        padding: '22px',
        borderRadius: 18,
        background: 'rgba(255,255,255,0.04)',
        border: `1px solid rgba(255,255,255,0.07)`,
        backdropFilter: 'blur(16px)',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        textAlign: 'left',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
        e.currentTarget.style.borderColor = `${room.color || '#0a84ff'}50`;
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = `0 8px 30px ${room.color || '#0a84ff'}15`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)';
        e.currentTarget.style.transform = 'none';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Color accent */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 3,
        background: `linear-gradient(90deg, ${room.color || '#0a84ff'}, transparent)`,
        borderRadius: '18px 18px 0 0',
      }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          background: `${room.color || '#0a84ff'}20`,
          border: `1px solid ${room.color || '#0a84ff'}30`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 16,
          fontWeight: 800,
          color: room.color || '#0a84ff',
          fontFamily: 'monospace',
        }}>
          {room.name[0].toUpperCase()}
        </div>
        {isOwner && (
          <span style={{
            fontSize: 10,
            fontWeight: 700,
            color: '#ff9f0a',
            background: 'rgba(255,159,10,0.12)',
            border: '1px solid rgba(255,159,10,0.25)',
            padding: '3px 9px',
            borderRadius: 100,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
          }}>
            Owner
          </span>
        )}
      </div>

      <h3 style={{
        fontSize: 15,
        fontWeight: 700,
        color: 'rgba(255,255,255,0.88)',
        marginBottom: 4,
        letterSpacing: '-0.02em',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}>
        {room.name}
      </h3>

      {room.description && (
        <p style={{
          fontSize: 13,
          color: 'rgba(255,255,255,0.35)',
          marginBottom: 12,
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          lineHeight: 1.5,
        }}>
          {room.description}
        </p>
      )}

      {/* Code badge */}
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '4px 10px',
        borderRadius: 8,
        background: 'rgba(255,255,255,0.06)',
        marginBottom: 14,
      }}>
        <Hash size={11} color="rgba(255,255,255,0.4)" />
        <span style={{ fontSize: 13, fontFamily: 'monospace', fontWeight: 700, color: 'rgba(255,255,255,0.55)', letterSpacing: '0.08em' }}>
          {room.code}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'rgba(255,255,255,0.35)', fontSize: 12 }}>
          <FileText size={12} />
          {docCount} file{docCount !== 1 ? 's' : ''}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'rgba(255,255,255,0.35)', fontSize: 12 }}>
          <Users size={12} />
          {memberCount} member{memberCount !== 1 ? 's' : ''}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'rgba(255,255,255,0.35)', fontSize: 12, marginLeft: 'auto' }}>
          <Clock size={12} />
          {new Date(room.createdAt).toLocaleDateString()}
        </div>
      </div>
    </button>
  );
};

const EmptyState = ({ onCreate, onJoin }) => (
  <div style={{
    textAlign: 'center',
    padding: '80px 24px',
    borderRadius: 24,
    background: 'rgba(255,255,255,0.02)',
    border: '1px dashed rgba(255,255,255,0.1)',
  }}>
    <div style={{
      width: 64,
      height: 64,
      borderRadius: 18,
      background: 'rgba(255,255,255,0.05)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 20px',
    }}>
      <FolderOpen size={28} color="rgba(255,255,255,0.25)" />
    </div>
    <h3 style={{ fontSize: 20, fontWeight: 700, color: 'rgba(255,255,255,0.5)', marginBottom: 8, letterSpacing: '-0.02em' }}>
      No rooms yet
    </h3>
    <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.3)', marginBottom: 32, lineHeight: 1.6 }}>
      Create a room to start sharing documents,<br />or join one with a room code.
    </p>
    <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
      <button onClick={onCreate} className="btn-primary" style={{ padding: '12px 24px' }}>
        <Plus size={16} /> Create Room
      </button>
      <button onClick={onJoin} className="btn-secondary" style={{ padding: '12px 24px' }}>
        <Hash size={16} /> Join Room
      </button>
    </div>
  </div>
);

const Modal = ({ onClose, title, icon, iconColor, children }) => (
  <div
    onClick={e => e.target === e.currentTarget && onClose()}
    style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.7)',
      backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
      zIndex: 200,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    }}
  >
    <div style={{
      width: '100%',
      maxWidth: 440,
      background: 'rgba(20, 20, 30, 0.95)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 24,
      backdropFilter: 'blur(30px)',
      animation: 'scaleIn 0.3s ease',
      overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '22px 24px',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32,
            height: 32,
            borderRadius: 9,
            background: `${iconColor}20`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: iconColor,
          }}>
            {icon}
          </div>
          <h2 style={{ fontSize: 17, fontWeight: 700, color: 'rgba(255,255,255,0.9)', letterSpacing: '-0.02em' }}>
            {title}
          </h2>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'rgba(255,255,255,0.07)',
            border: 'none',
            color: 'rgba(255,255,255,0.5)',
            cursor: 'pointer',
            borderRadius: 8,
            width: 28,
            height: 28,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.07)'}
        >
          <X size={14} />
        </button>
      </div>
      <div style={{ padding: '24px' }}>{children}</div>
    </div>
  </div>
);

const FormField = ({ label, children }) => (
  <div>
    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.45)', marginBottom: 8, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
      {label}
    </label>
    {children}
  </div>
);

export default Dashboard;
