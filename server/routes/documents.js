const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const zlib = require('zlib');
const Document = require('../models/Document');
const Room = require('../models/Room');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'text/csv',
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/zip',
    'application/x-zip-compressed'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} not allowed`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB per file
    files: 10 // Max 10 files at once
  }
});

// Upload documents to a room
router.post('/upload/:roomId', protect, upload.array('documents', 10), async (req, res) => {
  try {
    const room = await Room.findById(req.params.roomId);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Check if user is owner or member
    const isOwner = room.owner.toString() === req.user._id.toString();
    const isMember = room.members.some(m => m.user.toString() === req.user._id.toString());

    if (!isOwner && !isMember) {
      return res.status(403).json({ message: 'You must be a room member to upload documents' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }

    const { description, tags } = req.body;
    const documents = [];

    for (const file of req.files) {
      // Create a compressed path
      const compressedPath = file.path + '.gz';

      // Compress the file and save to compressedPath
      await new Promise((resolve, reject) => {
        const readStream = fs.createReadStream(file.path);
        const writeStream = fs.createWriteStream(compressedPath);
        const gzip = zlib.createGzip();

        readStream.pipe(gzip).pipe(writeStream)
          .on('finish', () => {
            // Remove the original uncompressed file to save space
            fs.unlinkSync(file.path);
            resolve();
          })
          .on('error', reject);
      });

      // We still record the original file size, but its stored compressed
      const doc = await Document.create({
        name: file.originalname.replace(/\.[^/.]+$/, ''), // name without extension
        originalName: file.originalname,
        filename: file.filename,
        path: compressedPath, // Keep track of the actual .gz file path
        mimetype: file.mimetype,
        size: file.size,
        uploadedBy: req.user._id,
        room: room._id,
        description: description || '',
        tags: tags ? tags.split(',').map(t => t.trim()) : []
      });

      await doc.populate('uploadedBy', 'name email avatar');
      documents.push(doc);

      room.documents.push(doc._id);
    }

    await room.save();

    res.status(201).json({
      success: true,
      documents,
      message: `${documents.length} file(s) uploaded successfully`
    });
  } catch (error) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File too large. Maximum size is 50MB' });
    }
    res.status(500).json({ message: error.message || 'Server error uploading files' });
  }
});

// Get documents in a room
router.get('/room/:roomId', protect, async (req, res) => {
  try {
    const room = await Room.findById(req.params.roomId);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const isOwner = room.owner.toString() === req.user._id.toString();
    const isMember = room.members.some(m => m.user.toString() === req.user._id.toString());

    if (!isOwner && !isMember) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const documents = await Document.find({ room: req.params.roomId })
      .populate('uploadedBy', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, documents });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Download a document
router.get('/download/:id', protect, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id).populate('room');

    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const room = document.room;
    const isOwner = room.owner.toString() === req.user._id.toString();
    const isMember = room.members.some(m => m.user.toString() === req.user._id.toString());

    if (!isOwner && !isMember) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (!fs.existsSync(document.path)) {
      return res.status(404).json({ message: 'File not found on server' });
    }

    // Provide decompression on download if file exists
    // The path field contains the path to the compressed .gz file

    // Increment download count
    document.downloadCount += 1;
    await document.save();

    // Decompress on the fly
    const readStream = fs.createReadStream(document.path);
    const gunzip = zlib.createGunzip();

    res.setHeader('Content-disposition', 'attachment; filename=' + document.originalName);
    res.setHeader('Content-type', document.mimetype);

    readStream.pipe(gunzip).pipe(res);

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a document
router.delete('/:id', protect, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // Only uploader or room owner can delete
    const room = await Room.findById(document.room);
    const isRoomOwner = room.owner.toString() === req.user._id.toString();
    const isUploader = document.uploadedBy.toString() === req.user._id.toString();

    if (!isRoomOwner && !isUploader) {
      return res.status(403).json({ message: 'You can only delete files you uploaded' });
    }

    // Delete file from disk
    if (fs.existsSync(document.path)) {
      fs.unlinkSync(document.path);
    }

    // Remove from room
    await Room.findByIdAndUpdate(document.room, {
      $pull: { documents: document._id }
    });

    await Document.findByIdAndDelete(document._id);

    res.json({ success: true, message: 'Document deleted successfully' });
  } catch (error) {
    console.error('[DELETE_DOC] Error:', error);
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
});

// Update document info
router.put('/:id', protect, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const isUploader = document.uploadedBy.toString() === req.user._id.toString();
    if (!isUploader) {
      return res.status(403).json({ message: 'You can only update files you uploaded' });
    }

    const { name, description, tags } = req.body;
    if (name) document.name = name;
    if (description !== undefined) document.description = description;
    if (tags) document.tags = tags;

    await document.save();
    await document.populate('uploadedBy', 'name email avatar');

    res.json({ success: true, document });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
