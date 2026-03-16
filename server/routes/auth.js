const express = require('express');
const jwt = require('jsonwebtoken');
const https = require('https');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Fetch Firebase's public RSA certs (cached for 1 hour)
let certCache = { keys: {}, expiresAt: 0 };
function getFirebaseCerts() {
  return new Promise((resolve, reject) => {
    if (Date.now() < certCache.expiresAt) return resolve(certCache.keys);
    https.get(
      'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',
      (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          certCache.keys = JSON.parse(data);
          certCache.expiresAt = Date.now() + 60 * 60 * 1000; // 1 hour
          resolve(certCache.keys);
        });
      }
    ).on('error', reject);
  });
}

async function verifyFirebaseToken(idToken) {
  const certs = await getFirebaseCerts();
  // Decode header to get key id
  const header = JSON.parse(Buffer.from(idToken.split('.')[0], 'base64url').toString());
  const cert = certs[header.kid];
  if (!cert) throw new Error('Invalid token key id');
  return jwt.verify(idToken, cert, {
    algorithms: ['RS256'],
    audience: 'docvault-6e41f',
    issuer: 'https://securetoken.google.com/docvault-6e41f'
  });
}

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: '30d'
  });
};

// Google OAuth (Firebase ID token verification)
router.post('/google', async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ message: 'No ID token provided' });
    }

    // Verify the Firebase ID token using Google's public certs
    const payload = await verifyFirebaseToken(idToken);
    const { email, name, picture, uid: googleId } = payload;

    // Find existing user or create new one
    let user = await User.findOne({ email });

    if (!user) {
      const randomPassword = Math.random().toString(36).slice(-12) + 'Aa1!';
      user = await User.create({
        name: name || email.split('@')[0],
        email,
        password: randomPassword,
        avatar: picture || null,
        googleId
      });
    } else {
      if (!user.avatar && picture) {
        user.avatar = picture;
        await user.save();
      }
    }

    const token = generateToken(user._id);
    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('[GOOGLE_AUTH] Error:', error.message);
    res.status(401).json({ message: 'Google sign-in failed: ' + error.message });
  }
});

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email and password' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const user = await User.create({ name, email, password });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Get current user
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('createdRooms', 'name code memberCount createdAt')
      .populate('joinedRooms', 'name code memberCount createdAt');

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        createdRooms: user.createdRooms,
        joinedRooms: user.joinedRooms,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
