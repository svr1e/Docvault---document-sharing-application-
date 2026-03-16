import React from 'react';

const MeshBackground = () => {
  return (
    <div className="mesh-bg">
      {/* Main gradient blobs */}
      <div className="mesh-blob" style={{
        width: 800,
        height: 800,
        top: '-200px',
        left: '-200px',
        background: 'radial-gradient(circle, #0a84ff, transparent)',
        opacity: 0.12,
        animation: 'float 20s ease-in-out infinite',
      }} />
      <div className="mesh-blob" style={{
        width: 600,
        height: 600,
        top: '30%',
        right: '-150px',
        background: 'radial-gradient(circle, #bf5af2, transparent)',
        opacity: 0.1,
        animation: 'float 25s ease-in-out infinite reverse',
      }} />
      <div className="mesh-blob" style={{
        width: 500,
        height: 500,
        bottom: '-100px',
        left: '30%',
        background: 'radial-gradient(circle, #5ac8fa, transparent)',
        opacity: 0.08,
        animation: 'float 18s ease-in-out infinite 5s',
      }} />
      {/* Grid overlay */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `
          linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px',
      }} />
      {/* Noise texture overlay */}
      <div style={{
        position: 'absolute',
        inset: 0,
        opacity: 0.03,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'repeat',
      }} />
    </div>
  );
};

export default MeshBackground;
