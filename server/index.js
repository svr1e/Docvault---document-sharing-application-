const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const roomRoutes = require('./routes/rooms');
const documentRoutes = require('./routes/documents');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/documents', documentRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'DocVault API running' });
});

// ─── Socket.io: Online Presence ─────────────────────────────────────────────
// roomOnlineUsers: Map<roomCode, Map<socketId, { id, name, email, avatar }>>
const roomOnlineUsers = new Map();

io.on('connection', (socket) => {
  // User joins a room
  socket.on('join-room', ({ roomCode, user }) => {
    if (!roomCode || !user) return;

    socket.join(roomCode);
    socket.data.roomCode = roomCode;
    socket.data.user = user;

    if (!roomOnlineUsers.has(roomCode)) {
      roomOnlineUsers.set(roomCode, new Map());
    }
    roomOnlineUsers.get(roomCode).set(socket.id, user);

    // Broadcast updated online list to everyone in the room
    io.to(roomCode).emit('online-users', {
      users: Array.from(roomOnlineUsers.get(roomCode).values())
    });
  });

  // User leaves a room explicitly (e.g. navigates away)
  socket.on('leave-room', ({ roomCode }) => {
    handleLeave(socket, roomCode);
  });

  // User disconnects
  socket.on('disconnect', () => {
    const { roomCode } = socket.data;
    if (roomCode) handleLeave(socket, roomCode);
  });
});

function handleLeave(socket, roomCode) {
  socket.leave(roomCode);
  if (roomOnlineUsers.has(roomCode)) {
    roomOnlineUsers.get(roomCode).delete(socket.id);
    if (roomOnlineUsers.get(roomCode).size === 0) {
      roomOnlineUsers.delete(roomCode);
    } else {
      io.to(roomCode).emit('online-users', {
        users: Array.from(roomOnlineUsers.get(roomCode).values())
      });
    }
  }
}

// ─── Database + Start ────────────────────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/docvault')
  .then(() => {
    console.log('✅ MongoDB connected');
    const PORT = process.env.PORT || 5001;
    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

module.exports = app;
