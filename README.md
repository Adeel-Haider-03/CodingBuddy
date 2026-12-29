# CodingBuddy ⚡

> **Tinder for Developers** — Connect with coders who share your tech stack. Swipe, match, and build together.

![Node.js](https://img.shields.io/badge/Node.js-22-green)
![Express](https://img.shields.io/badge/Express-5-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-brightgreen)
![Socket.io](https://img.shields.io/badge/Socket.io-4-black)
![React](https://img.shields.io/badge/React-19-cyan)

## Features

### Core
- 🎯 **Skill-Based Matching** — MongoDB aggregation ranks users by overlapping skills
- 💬 **Real-Time Chat** — Socket.io with typing indicators, read receipts, online presence
- 🔔 **Live Notifications** — Real-time push via WebSocket + REST fallback
- 🔐 **JWT Authentication** — HTTP-only cookies, bcrypt hashing, rate-limited auth

### Backend
- ⚡ **Express 5** with API versioning (`/api/v1/`)
- 🛡️ **Security** — Helmet, CORS, rate limiting (general + auth-specific)
- 📋 **Winston Logging** — Structured logs with file rotation (error + combined)
- ⏰ **Cron Jobs** — Stale request cleanup, inactive user flagging, daily stats
- ☁️ **Cloudinary** — Profile photo upload with face-aware cropping
- 🧩 **Error Handling** — Centralized AppError class + global error middleware
- 🗜️ **Compression** — Gzip responses via `compression` middleware

### Frontend
- 🎨 **Premium Dark UI** — Glassmorphism, gradients, micro-animations
- 📱 **Responsive** — Mobile-first design
- ⚛️ **React 19** with Vite, React Router, Framer Motion
- 🔌 **Socket Context** — Auto-connect/disconnect on auth state changes

### DevOps
- 🐳 **Docker** — Multi-stage Dockerfile + docker-compose (App + MongoDB + Nginx)
- 🌐 **Nginx** — Reverse proxy with WebSocket upgrade, gzip, rate limiting, SSL-ready
- 🏥 **Health Check** — `GET /api/health` endpoint + Docker healthcheck

### AI Features (Google Gemini)
- 🎯 **AI Developer Match** — Analyzes skill compatibility & collaboration potential
- ✍️ **AI Bio Generator** — Generates professional bios in 3 tones (professional/casual/creative)
- 🤖 **AI Chat Assistant** — In-chat code explainer, snippet generator, debugging helper
- 📄 **AI Resume Review** — Profile strength scoring with actionable improvements
- 🚀 **AI Project Ideas** — Personalized project recommendations based on your skills

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 19, Vite, Framer Motion, Socket.io-client, Axios |
| Backend | Node.js, Express 5, Socket.io, JWT, bcrypt |
| Database | MongoDB Atlas, Mongoose ODM |
| Upload | Cloudinary, Multer |
| AI | Google Gemini 2.0 Flash (free tier) |
| Infra | Docker, Nginx, node-cron, Winston |

## Project Structure

```
CodingBuddy/
├── src/                      # Backend
│   ├── server.js             # Entry point (HTTP + Socket.io)
│   ├── app.js                # Express app setup
│   ├── config/
│   │   ├── database.js       # MongoDB connection with pooling
│   │   ├── socket.js         # Socket.io with JWT auth, chat, presence
│   │   ├── logger.js         # Winston structured logging
│   │   └── cloudinary.js     # Cloudinary + Multer upload
│   ├── models/
│   │   ├── user.js           # User with skills, social links, presence
│   │   ├── connectionRequest.js
│   │   ├── message.js        # Chat messages with read receipts
│   │   └── notification.js   # TTL-indexed notifications
│   ├── routes/
│   │   ├── auth.js           # Signup, login, logout
│   │   ├── profile.js        # View, edit, photo upload, password
│   │   ├── connection.js     # Send/respond with real-time notifications
│   │   ├── feed.js           # Skill-matching aggregation
│   │   ├── userRequests.js   # Received, sent, connections
│   │   ├── chat.js           # Conversations, history, mark-read
│   │   └── notification.js   # List, unread count, mark-read
│   ├── middlewares/
│   │   ├── userAuth.js       # JWT cookie authentication
│   │   ├── errorHandler.js   # Global error handling
│   │   └── rateLimiter.js    # API + auth rate limiting
│   ├── cron/
│   │   └── cronJobs.js       # Scheduled tasks
│   └── utils/
│       ├── AppError.js       # Custom error class
│       └── helper.js         # Validation helpers
├── client/                   # Frontend (Vite + React)
│   └── src/
│       ├── context/          # AuthContext, SocketContext
│       ├── services/         # Axios API layer
│       ├── components/       # Navbar, NotificationBell
│       └── pages/            # Landing, Login, Feed, Chat, Profile...
├── nginx.conf                # Production reverse proxy
├── Dockerfile                # Multi-stage build
├── docker-compose.yml        # App + MongoDB + Nginx
└── .env.example              # Environment variables template
```

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Cloudinary account (for photo uploads)

### 1. Clone & Install
```bash
git clone https://github.com/yourusername/CodingBuddy.git
cd CodingBuddy
npm install
cd client && npm install && cd ..
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, Cloudinary keys
```

### 3. Run Development
```bash
# Terminal 1 — Backend
npm run dev

# Terminal 2 — Frontend
cd client && npm run dev
```

### 4. Open
- Frontend: http://localhost:5173
- API: http://localhost:3000/api/v1
- Health: http://localhost:3000/api/health

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/signup` | Create account |
| POST | `/api/v1/auth/login` | Login |
| POST | `/api/v1/auth/demo` | Start a temporary demo account |
| POST | `/api/v1/auth/logout` | Logout |
| GET | `/api/v1/profile/view` | View profile |
| PATCH | `/api/v1/profile/update` | Update profile |
| PATCH | `/api/v1/profile/photo` | Upload photo |
| GET | `/api/v1/feed` | Get matched users |
| POST | `/api/v1/connection/send/:status/:userId` | Send request |
| POST | `/api/v1/connection/respond/:status/:requestId` | Accept/reject |
| GET | `/api/v1/user/connections` | List friends |
| GET | `/api/v1/chat/conversations` | Chat list |
| GET | `/api/v1/chat/history/:userId` | Chat history |
| GET | `/api/v1/notifications` | Notifications |
| POST | `/api/v1/ai/match` | AI developer matching |
| POST | `/api/v1/ai/bio` | AI bio generator |
| POST | `/api/v1/ai/chat-assist` | AI chat assistant |
| POST | `/api/v1/ai/resume-review` | AI profile review |
| POST | `/api/v1/ai/project-ideas` | AI project recommendations |

## Demo

**Try the demo** on the home or login page signs a visitor in without a password. Each visitor gets a
private account that is deleted after 24 hours. Demo accounts see only sample profiles, and real users
never see demo or sample accounts. Photo upload, password change and account deletion are turned off.

## Docker Deployment

```bash
docker-compose up -d
```

## License

ISC