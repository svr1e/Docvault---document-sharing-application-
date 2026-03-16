import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import {
  Download, Trash2, ArrowLeft, Copy, Users, FileText,
  File, Image, Film, Archive, Hash, Crown, UserX, LogOut,
  UploadCloud, CheckCircle, AlertCircle, Wifi
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const FileIcon = ({ mimetype, size = 20 }) => {
  if (mimetype?.includes('pdf')) return <FileText size={size} color="#ff6b6b" />;
  if (mimetype?.includes('word') || mimetype?.includes('document')) return <FileText size={size} color="#4dabf7" />;
  if (mimetype?.includes('sheet') || mimetype?.includes('excel')) return <FileText size={size} color="#69db7c" />;
  if (mimetype?.includes('presentation') || mimetype?.includes('powerpoint')) return <FileText size={size} color="#ff922b" />;
  if (mimetype?.includes('image')) return <Image size={size} color="#cc5de8" />;
  if (mimetype?.includes('text')) return <FileText size={size} color="#a9e34b" />;
  if (mimetype?.includes('zip') || mimetype?.includes('archive')) return <Archive size={size} color="#ffd43b" />;
  if (mimetype?.includes('video')) return <Film size={size} color="#f06595" />;
  return <File size={size} color="rgba(255,255,255,0.4)" />;
};

const getFileTypeColor = (mimetype) => {
  if (mimetype?.includes('pdf')) return '#ff6b6b';
  if (mimetype?.includes('word') || mimetype?.includes('document')) return '#4dabf7';
  if (mimetype?.includes('sheet') || mimetype?.includes('excel')) return '#69db7c';
  if (mimetype?.includes('presentation') || mimetype?.includes('powerpoint')) return '#ff922b';
  if (mimetype?.includes('image')) return '#cc5de8';
  if (mimetype?.includes('text')) return '#a9e34b';
  if (mimetype?.includes('zip')) return '#ffd43b';
  return 'rgba(255,255,255,0.4)';
};

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDate = (date) => new Date(date).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', year: 'numeric'
});

const RoomPage = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [room, setRoom] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(true);
  const [, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [activeTab, setActiveTab] = useState('files');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const socketRef = useRef(null);
  const [copySuccess, setCopySuccess] = useState(false);

  const fetchRoom = useCallback(async () => {
    try {
      const { data } = await axios.get(`/api/rooms/code/${code}`);
      setRoom(data.room);
      setIsOwner(data.isOwner);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load room');
      if (err.response?.status === 403 || err.response?.status === 404) {
        navigate('/dashboard');
      }
    } finally {
      setLoading(false);
    }
  }, [code, navigate]);

  useEffect(() => { fetchRoom(); }, [fetchRoom]);

  // Socket.io: online presence
  useEffect(() => {
    if (!room || !user) return;

    const socket = io('http://localhost:5001', { transports: ['websocket'] });
    socketRef.current = socket;

    socket.emit('join-room', {
      roomCode: room.code,
      user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar }
    });

    socket.on('online-users', ({ users }) => {
      setOnlineUsers(users);
    });

    return () => {
      socket.emit('leave-room', { roomCode: room.code });
      socket.disconnect();
    };
  }, [room, user]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(room.code);
    setCopySuccess(true);
    toast.success('Room code copied!');
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleFileUpload = async (files) => {
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    setUploading(true);
    setUploadProgress(fileArray.map(f => ({ name: f.name, progress: 0, status: 'uploading' })));

    const formData = new FormData();
    fileArray.forEach(f => formData.append('documents', f));

    try {
      const { data } = await axios.post(`/api/documents/upload/${room._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          const pct = Math.round((e.loaded * 100) / e.total);
          setUploadProgress(prev => prev.map(p => ({ ...p, progress: pct })));
        },
      });

      setUploadProgress(prev => prev.map(p => ({ ...p, status: 'done', progress: 100 })));
      toast.success(data.message || 'Files uploaded!');
      setTimeout(() => {
        setUploadProgress([]);
        fetchRoom();
      }, 1500);
    } catch (err) {
      setUploadProgress(prev => prev.map(p => ({ ...p, status: 'error' })));
      toast.error(err.response?.data?.message || 'Upload failed');
      setTimeout(() => setUploadProgress([]), 2000);
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (doc) => {
    try {
      const response = await axios.get(`/api/documents/download/${doc._id}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', doc.originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`Downloading "${doc.originalName}"`);
    } catch (err) {
      toast.error('Download failed');
    }
  };

  const handleDeleteDoc = async (doc) => {
    if (!window.confirm(`Delete "${doc.name}"? This cannot be undone.`)) return;
    try {
      await axios.delete(`/api/documents/${doc._id}`);
      toast.success('File deleted');
      fetchRoom();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const handleLeaveRoom = async () => {
    if (!window.confirm('Leave this room?')) return;
    try {
      // Disconnect socket before leaving
      if (socketRef.current) {
        socketRef.current.emit('leave-room', { roomCode: room.code });
        socketRef.current.disconnect();
      }
      await axios.post(`/api/rooms/${room._id}/leave`);
      toast.success('Left room successfully');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to leave room');
    }
  };

  const handleDeleteRoom = async () => {
    if (!window.confirm(`Delete room "${room.name}"? All documents will be permanently deleted.`)) return;
    try {
      await axios.delete(`/api/rooms/${room._id}`);
      toast.success('Room deleted');
      navigate('/dashboard');
    } catch (err) {
      toast.error('Failed to delete room');
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Remove this member?')) return;
    try {
      await axios.delete(`/api/rooms/${room._id}/members/${userId}`);
      toast.success('Member removed');
      fetchRoom();
    } catch (err) {
      toast.error('Failed to remove member');
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 1 }}>
        <Navbar />
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ width: 36, height: 36, margin: '0 auto 16px' }} />
          <p style={{ color: 'rgba(255,255,255,0.4)' }}>Loading room...</p>
        </div>
      </div>
    );
  }

  if (!room) return null;

  const documents = room.documents || [];
  const members = room.members || [];
  const memberCount = members.length + 1;

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      <Navbar />

      <div style={{ paddingTop: 64 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>

          {/* Back button */}
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'none',
              border: 'none',
              color: 'rgba(255,255,255,0.45)',
              cursor: 'pointer',
              fontSize: 14,
              fontWeight: 500,
              marginBottom: 28,
              padding: 0,
              transition: 'color 0.2s',
              fontFamily: 'inherit',
            }}
            onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.8)'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.45)'}
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>

          {/* Room header */}
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            marginBottom: 32,
            flexWrap: 'wrap',
            gap: 20,
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
              {/* Room avatar */}
              <div style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                background: `${room.color || '#0a84ff'}22`,
                border: `1.5px solid ${room.color || '#0a84ff'}40`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                fontWeight: 800,
                color: room.color || '#0a84ff',
                flexShrink: 0,
              }}>
                {room.name[0].toUpperCase()}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <h1 style={{
                    fontSize: 'clamp(20px, 3vw, 28px)',
                    fontWeight: 800,
                    color: 'rgba(255,255,255,0.92)',
                    letterSpacing: '-0.03em',
                  }}>
                    {room.name}
                  </h1>
                  {isOwner && (
                    <span style={{
                      fontSize: 11,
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
                {room.description && (
                  <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>
                    {room.description}
                  </p>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 10, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.35)', fontSize: 13 }}>
                    <FileText size={13} /> {documents.length} documents
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.35)', fontSize: 13 }}>
                    <Users size={13} /> {memberCount} member{memberCount !== 1 ? 's' : ''}
                  </div>
                </div>
              </div>
            </div>

            {/* Room code + actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button
                onClick={handleCopyCode}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 16px',
                  borderRadius: 12,
                  background: copySuccess ? 'rgba(48, 209, 88, 0.1)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${copySuccess ? 'rgba(48, 209, 88, 0.35)' : 'rgba(255,255,255,0.1)'}`,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  fontFamily: 'inherit',
                }}
              >
                <Hash size={13} color="rgba(255,255,255,0.4)" />
                <span style={{
                  fontFamily: 'monospace',
                  fontSize: 15,
                  fontWeight: 800,
                  letterSpacing: '0.12em',
                  color: 'rgba(255,255,255,0.75)',
                }}>
                  {room.code}
                </span>
                {copySuccess ? (
                  <CheckCircle size={14} color="#30d158" />
                ) : (
                  <Copy size={13} color="rgba(255,255,255,0.35)" />
                )}
              </button>

              {isOwner ? (
                <button onClick={handleDeleteRoom} className="btn-danger" style={{ padding: '10px 16px', fontSize: 13 }}>
                  <Trash2 size={14} /> Delete Room
                </button>
              ) : (
                <button onClick={handleLeaveRoom} className="btn-danger" style={{ padding: '10px 16px', fontSize: 13 }}>
                  <LogOut size={14} /> Leave Room
                </button>
              )}
            </div>
          </div>

          {/* Online now banner */}
          {onlineUsers.length > 0 && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              padding: '10px 16px',
              borderRadius: 12,
              background: 'rgba(48, 209, 88, 0.07)',
              border: '1px solid rgba(48, 209, 88, 0.2)',
              marginBottom: 20,
              flexWrap: 'wrap',
              gap: '8px 12px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Wifi size={13} color="#30d158" />
                <span style={{ fontSize: 13, fontWeight: 600, color: '#30d158' }}>
                  {onlineUsers.length} online now
                </span>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {onlineUsers.map((u, i) => (
                  <span
                    key={i}
                    style={{
                      fontSize: 12,
                      color: 'rgba(255,255,255,0.6)',
                      background: 'rgba(255,255,255,0.06)',
                      padding: '3px 10px',
                      borderRadius: 100,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                    }}
                  >
                    <span style={{
                      width: 6, height: 6,
                      borderRadius: '50%',
                      background: '#30d158',
                      display: 'inline-block',
                      boxShadow: '0 0 6px #30d158',
                    }} />
                    {u.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tabs */}
          <div style={{
            display: 'flex',
            gap: 4,
            padding: '4px',
            background: 'rgba(255,255,255,0.04)',
            borderRadius: 12,
            border: '1px solid rgba(255,255,255,0.07)',
            marginBottom: 28,
            width: 'fit-content',
          }}>
            {[
              { id: 'files', label: 'Files', count: documents.length },
              { id: 'members', label: 'Members', count: memberCount },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '9px 20px',
                  borderRadius: 9,
                  border: 'none',
                  background: activeTab === tab.id ? 'rgba(255,255,255,0.1)' : 'none',
                  color: activeTab === tab.id ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.4)',
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 7,
                  fontFamily: 'inherit',
                }}
              >
                {tab.label}
                <span style={{
                  fontSize: 11,
                  fontWeight: 700,
                  background: activeTab === tab.id ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.07)',
                  padding: '1px 7px',
                  borderRadius: 100,
                }}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* FILES TAB */}
          {activeTab === 'files' && (
            <div>
              {/* Upload zone */}
              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={e => {
                  e.preventDefault();
                  setDragOver(false);
                  handleFileUpload(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: `2px dashed ${dragOver ? '#0a84ff' : 'rgba(255,255,255,0.12)'}`,
                  borderRadius: 20,
                  padding: '40px 32px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  background: dragOver ? 'rgba(10, 132, 255, 0.05)' : 'rgba(255,255,255,0.02)',
                  marginBottom: 24,
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  style={{ display: 'none' }}
                  onChange={e => handleFileUpload(e.target.files)}
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.jpg,.jpeg,.png,.gif,.webp,.zip"
                />
                <div style={{
                  width: 52,
                  height: 52,
                  borderRadius: 14,
                  background: 'rgba(10, 132, 255, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                  color: '#0a84ff',
                }}>
                  <UploadCloud size={24} />
                </div>
                <p style={{ fontSize: 16, fontWeight: 600, color: 'rgba(255,255,255,0.75)', marginBottom: 6 }}>
                  Drop files here or <span style={{ color: '#0a84ff' }}>browse</span>
                </p>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>
                  PDF, Word, Excel, PowerPoint, Images, ZIP — up to 50MB each
                </p>
              </div>

              {/* Upload progress */}
              {uploadProgress.length > 0 && (
                <div style={{ marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {uploadProgress.map((p, i) => (
                    <div key={i} style={{
                      padding: '12px 16px',
                      borderRadius: 12,
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                    }}>
                      {p.status === 'done' ? (
                        <CheckCircle size={16} color="#30d158" />
                      ) : p.status === 'error' ? (
                        <AlertCircle size={16} color="#ff375f" />
                      ) : (
                        <div className="spinner" style={{ width: 16, height: 16, flexShrink: 0 }} />
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,0.75)', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.name}
                        </p>
                        <div style={{
                          height: 3,
                          borderRadius: 3,
                          background: 'rgba(255,255,255,0.1)',
                          overflow: 'hidden',
                        }}>
                          <div style={{
                            height: '100%',
                            width: `${p.progress}%`,
                            background: p.status === 'done' ? '#30d158' : p.status === 'error' ? '#ff375f' : '#0a84ff',
                            transition: 'width 0.3s ease',
                            borderRadius: 3,
                          }} />
                        </div>
                      </div>
                      <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', flexShrink: 0 }}>{p.progress}%</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Documents list */}
              {documents.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '60px 24px',
                  borderRadius: 20,
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}>
                  <FileText size={36} color="rgba(255,255,255,0.2)" style={{ marginBottom: 16 }} />
                  <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.4)', fontWeight: 600, marginBottom: 6 }}>No files yet</p>
                  <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.25)' }}>Upload files to get started</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {documents.map(doc => (
                    <DocumentRow
                      key={doc._id}
                      doc={doc}
                      user={user}
                      isOwner={isOwner}
                      onDownload={() => handleDownload(doc)}
                      onDelete={() => handleDeleteDoc(doc)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MEMBERS TAB */}
          {activeTab === 'members' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {/* Owner */}
              <MemberRow
                member={{ user: room.owner, role: 'owner' }}
                isOwner={true}
                canRemove={false}
                isOnline={onlineUsers.some(u => u.id === room.owner._id)}
              />
              {/* Members */}
              {members.map(m => (
                <MemberRow
                  key={m.user._id}
                  member={m}
                  isOwner={false}
                  canRemove={isOwner && m.user._id !== user?.id}
                  onRemove={() => handleRemoveMember(m.user._id)}
                  isOnline={onlineUsers.some(u => u.id === m.user._id)}
                />
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

const DocumentRow = ({ doc, user, isOwner, onDownload, onDelete }) => {
  const [hover, setHover] = useState(false);
  const canDelete = isOwner || doc.uploadedBy?._id === user?.id;
  const color = getFileTypeColor(doc.mimetype);

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '16px 20px',
        borderRadius: 14,
        background: hover ? 'rgba(255,255,255,0.055)' : 'rgba(255,255,255,0.03)',
        border: `1px solid ${hover ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.06)'}`,
        transition: 'all 0.2s ease',
        flexWrap: 'wrap',
        gap: '12px 14px',
      }}
    >
      {/* Icon */}
      <div style={{
        width: 40,
        height: 40,
        borderRadius: 10,
        background: `${color}16`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}>
        <FileIcon mimetype={doc.mimetype} />
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontSize: 14,
          fontWeight: 600,
          color: 'rgba(255,255,255,0.85)',
          marginBottom: 3,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {doc.originalName}
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>{formatSize(doc.size)}</span>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.25)' }}>·</span>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>
            by {doc.uploadedBy?.name || 'Unknown'}
          </span>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.25)' }}>·</span>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>{formatDate(doc.createdAt)}</span>
          {doc.downloadCount > 0 && (
            <>
              <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.25)' }}>·</span>
              <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>{doc.downloadCount} downloads</span>
            </>
          )}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
        <button
          onClick={onDownload}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 14px',
            borderRadius: 9,
            border: '1px solid rgba(10, 132, 255, 0.3)',
            background: 'rgba(10, 132, 255, 0.1)',
            color: '#0a84ff',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            fontFamily: 'inherit',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(10, 132, 255, 0.2)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(10, 132, 255, 0.1)'}
        >
          <Download size={13} /> Download
        </button>
        {canDelete && (
          <button
            onClick={onDelete}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 36,
              height: 36,
              borderRadius: 9,
              border: '1px solid rgba(255, 55, 95, 0.2)',
              background: 'rgba(255, 55, 95, 0.06)',
              color: 'rgba(255, 55, 95, 0.7)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontFamily: 'inherit',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(255, 55, 95, 0.15)';
              e.currentTarget.style.borderColor = 'rgba(255, 55, 95, 0.4)';
              e.currentTarget.style.color = '#ff375f';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(255, 55, 95, 0.06)';
              e.currentTarget.style.borderColor = 'rgba(255, 55, 95, 0.2)';
              e.currentTarget.style.color = 'rgba(255, 55, 95, 0.7)';
            }}
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>
    </div>
  );
};

const MemberRow = ({ member, isOwner: isRoomOwner, canRemove, onRemove, isOnline }) => {
  const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  const u = member.user;

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      padding: '16px 20px',
      borderRadius: 14,
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.06)',
    }}>
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <div style={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          background: isRoomOwner
            ? 'linear-gradient(135deg, #ff9f0a, #ff375f)'
            : 'linear-gradient(135deg, #0a84ff, #bf5af2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 14,
          fontWeight: 700,
          color: 'white',
        }}>
          {getInitials(u?.name)}
        </div>
        {isOnline && (
          <span style={{
            position: 'absolute',
            bottom: 1,
            right: 1,
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: '#30d158',
            border: '2px solid #1a1a1f',
            boxShadow: '0 0 6px #30d158',
          }} />
        )}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>{u?.name}</p>
          {isRoomOwner && (
            <span style={{
              fontSize: 10,
              fontWeight: 700,
              color: '#ff9f0a',
              background: 'rgba(255,159,10,0.12)',
              border: '1px solid rgba(255,159,10,0.2)',
              padding: '2px 8px',
              borderRadius: 100,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}>
              <Crown size={9} /> Owner
            </span>
          )}
        </div>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>{u?.email}</p>
      </div>
      {canRemove && (
        <button
          onClick={onRemove}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 12px',
            borderRadius: 9,
            border: '1px solid rgba(255, 55, 95, 0.2)',
            background: 'rgba(255, 55, 95, 0.06)',
            color: 'rgba(255, 55, 95, 0.7)',
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 600,
            transition: 'all 0.2s ease',
            fontFamily: 'inherit',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(255, 55, 95, 0.15)';
            e.currentTarget.style.color = '#ff375f';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(255, 55, 95, 0.06)';
            e.currentTarget.style.color = 'rgba(255, 55, 95, 0.7)';
          }}
        >
          <UserX size={12} /> Remove
        </button>
      )}
    </div>
  );
};

export default RoomPage;
