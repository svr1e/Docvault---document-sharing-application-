const express = require('express');
const Room = require('../models/Room');
const User = require('../models/User');
const Document = require('../models/Document');
const { protect } = require('../middleware/auth');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Generate unique 6-char room code
const generateRoomCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// Create room
router.post('/create', protect, async (req, res) => {
  try {
    const { name, description, isPrivate, tags, color } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Room name is required' });
    }

    let code;
    let isUnique = false;
    while (!isUnique) {
      code = generateRoomCode();
      const existing = await Room.findOne({ code });
      if (!existing) isUnique = true;
    }

    const room = await Room.create({
      name,
      description,
      code,
      owner: req.user._id,
      isPrivate: isPrivate || false,
      tags: tags || [],
      color: color || '#6366f1',
      members: []
    });

    await User.findByIdAndUpdate(req.user._id, {
      $push: { createdRooms: room._id }
    });

    await room.populate('owner', 'name email avatar');

    res.status(201).json({
      success: true,
      room
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error creating room' });
  }
});

// Join room by code
router.post('/join', protect, async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ message: 'Room code is required' });
    }

    const room = await Room.findOne({ code: code.toUpperCase().trim() })
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .populate('documents');

    if (!room) {
      return res.status(404).json({ message: 'Room not found. Check the code and try again.' });
    }

    // Check if user is already owner
    if (room.owner._id.toString() === req.user._id.toString()) {
      return res.json({ success: true, room, message: 'Welcome back to your room!' });
    }

    // Check if already a member
    const alreadyMember = room.members.some(
      m => m.user._id.toString() === req.user._id.toString()
    );

    if (alreadyMember) {
      return res.json({ success: true, room, message: 'Welcome back!' });
    }

    // Check max members
    if (room.members.length + 1 >= room.maxMembers) {
      return res.status(400).json({ message: 'Room is at maximum capacity' });
    }

    // Add user to room members
    room.members.push({ user: req.user._id, role: 'member' });
    await room.save();

    await User.findByIdAndUpdate(req.user._id, {
      $push: { joinedRooms: room._id }
    });

    await room.populate('members.user', 'name email avatar');

    res.json({
      success: true,
      room,
      message: `You've joined "${room.name}"!`
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error joining room' });
  }
});

// Get room by code (for accessing)
router.get('/code/:code', protect, async (req, res) => {
  try {
    const room = await Room.findOne({ code: req.params.code.toUpperCase() })
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .populate({
        path: 'documents',
        populate: { path: 'uploadedBy', select: 'name email avatar' }
      });

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Check if user has access
    const isOwner = room.owner._id.toString() === req.user._id.toString();
    const isMember = room.members.some(
      m => m.user._id.toString() === req.user._id.toString()
    );

    if (!isOwner && !isMember) {
      return res.status(403).json({ message: 'You must join this room first' });
    }

    res.json({ success: true, room, isOwner });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's rooms
router.get('/my-rooms', protect, async (req, res) => {
  try {
    const createdRooms = await Room.find({ owner: req.user._id })
      .populate('owner', 'name email avatar')
      .populate('documents', 'name size')
      .sort({ createdAt: -1 });

    const joinedRooms = await Room.find({
      'members.user': req.user._id
    })
      .populate('owner', 'name email avatar')
      .populate('documents', 'name size')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      createdRooms,
      joinedRooms
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update room
router.put('/:id', protect, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (room.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the room owner can update it' });
    }

    const { name, description, isPrivate, tags, color } = req.body;

    if (name) room.name = name;
    if (description !== undefined) room.description = description;
    if (isPrivate !== undefined) room.isPrivate = isPrivate;
    if (tags) room.tags = tags;
    if (color) room.color = color;

    await room.save();
    await room.populate('owner', 'name email avatar');

    res.json({ success: true, room });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete room
router.delete('/:id', protect, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id).populate('documents');

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (room.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the room owner can delete it' });
    }

    // Delete all documents in room
    for (const doc of room.documents) {
      if (fs.existsSync(doc.path)) {
        fs.unlinkSync(doc.path);
      }
      await Document.findByIdAndDelete(doc._id);
    }

    // Remove room from all users
    await User.updateMany(
      { $or: [{ createdRooms: room._id }, { joinedRooms: room._id }] },
      { $pull: { createdRooms: room._id, joinedRooms: room._id } }
    );

    await Room.findByIdAndDelete(room._id);

    res.json({ success: true, message: 'Room deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Leave room
router.post('/:id/leave', protect, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const userId = req.user._id.toString();
    const ownerId = room.owner.toString();

    console.log(`[LEAVE] userId=${userId} ownerId=${ownerId} roomId=${req.params.id}`);

    if (ownerId === userId) {
      return res.status(400).json({ message: 'Owner cannot leave. Delete the room instead.' });
    }

    // Check if actually a member
    const isMember = room.members.some(m => m.user.toString() === userId);
    if (!isMember) {
      return res.status(400).json({ message: 'You are not a member of this room' });
    }

    room.members = room.members.filter(m => m.user.toString() !== userId);
    await room.save();

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { joinedRooms: room._id }
    });

    console.log(`[LEAVE] User ${userId} left room ${req.params.id} successfully`);
    res.json({ success: true, message: 'Left room successfully' });
  } catch (error) {
    console.error('[LEAVE] Error:', error);
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
});

// Remove member (owner only)
router.delete('/:id/members/:userId', protect, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (room.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the owner can remove members' });
    }

    room.members = room.members.filter(
      m => m.user.toString() !== req.params.userId
    );
    await room.save();

    await User.findByIdAndUpdate(req.params.userId, {
      $pull: { joinedRooms: room._id }
    });

    res.json({ success: true, message: 'Member removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
