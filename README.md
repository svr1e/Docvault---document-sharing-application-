# 🗂️ DocVault — Document Sharing Platform

A full-stack MERN application for secure, room-based document sharing. Upload files, generate a 6-character room code, and share it with your team for instant access.

---

## ✨ Features

- **🔐 JWT Authentication** — Secure register/login with token-based sessions
- **🏠 Room System** — Create private rooms with unique 6-character codes
- **📁 File Upload** — Drag & drop or browse to upload up to 10 files (50MB each)
- **📥 Secure Downloads** — Only authenticated room members can download
- **👥 Member Management** — Owners can remove members; members can leave rooms
- **🎨 Apple-Inspired UI** — Glassmorphism design with animated mesh backgrounds
- **📱 Mobile Responsive** — Fully optimized for all screen sizes
- **🗑️ File Management** — Delete your own files; room owners can delete any file
- **📊 Profile Dashboard** — View your rooms, stats, and manage your profile

---

## 🛠️ Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, React Router v6, Axios, Framer Motion |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Auth | JWT + bcryptjs |
| File Upload | Multer |
| Styling | Custom CSS with Glassmorphism |

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+ 
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone or extract the project**
   ```bash
   cd docvault
   ```

2. **Install all dependencies**
   ```bash
   npm run install-all
   ```
   
   Or manually:
   ```bash
   # Root
   npm install
   
   # Server
   cd server && npm install
   
   # Client
   cd ../client && npm install
   ```

3. **Configure environment**
   ```bash
   cd server
   cp .env.example .env
   ```
   
   Edit `server/.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/docvault
   JWT_SECRET=your_super_secret_key_here_change_in_production
   NODE_ENV=development
   ```

4. **Start the development servers**
   ```bash
   # From root directory (runs both frontend & backend)
   npm run dev
   ```
   
   Or start separately:
   ```bash
   # Terminal 1 - Backend
   cd server && npm run dev
   
   # Terminal 2 - Frontend  
   cd client && npm start
   ```

5. **Open your browser**
   - Frontend: http://localhost:3000
   - API: http://localhost:5000

---

## 📁 Project Structure

```
docvault/
├── server/
│   ├── models/
│   │   ├── User.js          # User schema with auth methods
│   │   ├── Room.js          # Room schema with member management
│   │   └── Document.js      # Document metadata schema
│   ├── routes/
│   │   ├── auth.js          # Register, login, profile endpoints
│   │   ├── rooms.js         # CRUD + join/leave endpoints
│   │   └── documents.js     # Upload, download, delete endpoints
│   ├── middleware/
│   │   └── auth.js          # JWT verification middleware
│   ├── uploads/             # Uploaded files stored here
│   ├── index.js             # Express app entry point
│   └── .env.example
│
├── client/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── context/
│       │   └── AuthContext.js    # Global auth state
│       ├── components/
│       │   ├── Navbar.js         # Navigation bar
│       │   └── MeshBackground.js # Animated background
│       ├── pages/
│       │   ├── LandingPage.js    # Marketing homepage
│       │   ├── AuthPage.js       # Login & register
│       │   ├── Dashboard.js      # Room overview + create/join
│       │   ├── RoomPage.js       # Room detail with file management
│       │   └── ProfilePage.js    # User profile
│       ├── App.js                # Routes & providers
│       └── index.css             # Global styles
│
└── package.json                  # Root scripts
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login & get token |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update name |

### Rooms
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/rooms/create` | Create room |
| POST | `/api/rooms/join` | Join by code |
| GET | `/api/rooms/code/:code` | Get room details |
| GET | `/api/rooms/my-rooms` | Get user's rooms |
| PUT | `/api/rooms/:id` | Update room |
| DELETE | `/api/rooms/:id` | Delete room |
| POST | `/api/rooms/:id/leave` | Leave room |
| DELETE | `/api/rooms/:id/members/:userId` | Remove member |

### Documents
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/documents/upload/:roomId` | Upload files |
| GET | `/api/documents/room/:roomId` | List documents |
| GET | `/api/documents/download/:id` | Download file |
| DELETE | `/api/documents/:id` | Delete file |
| PUT | `/api/documents/:id` | Update metadata |

---

## 🎨 Design Highlights

- **Glassmorphism** cards with backdrop blur and subtle borders
- **Animated mesh gradient** background with floating blobs
- **Micro-interactions** on all interactive elements
- **Apple-style typography** with Inter font
- **6-character room code** with digit-by-digit display
- **Progress bar** during file upload
- **Color-coded** file types (PDF=red, Word=blue, Excel=green, etc.)
- **Drag & drop** upload zone

---

## 🚀 Deployment

### MongoDB Atlas
Replace `MONGO_URI` in `.env` with your Atlas connection string.

### Environment Variables (Production)
```env
PORT=5000
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/docvault
JWT_SECRET=a_very_long_random_secret_key_for_production
NODE_ENV=production
CLIENT_URL=https://yourdomain.com
```

### Build for Production
```bash
# Build React app
cd client && npm run build

# The build folder can be served by the Express server
# or deployed to Vercel/Netlify
```

---

## 📝 Notes

- Uploaded files are stored locally in `server/uploads/`
- For production, consider using cloud storage (AWS S3, Cloudinary)
- Room codes are 6 characters (A-Z, 0-9), automatically generated
- Max file size: 50MB per file, 10 files per upload

---

Built with ❤️ using the MERN Stack
