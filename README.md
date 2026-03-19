# 💬 Lahza — Real-Time Messaging App

A full-stack real-time chat application built with the MERN stack and Socket.io. ChatSync supports live messaging, friendship management, notifications, media sharing, and a beautiful responsive UI with dark/light mode.

---

## 🚀 Features

- **Real-Time Messaging** — Instant message delivery powered by Socket.io WebSockets
- **Friendship System** — Send, accept, and reject friend requests with live notifications
- **Read Receipts** — Double-check marks to indicate when messages have been read
- **Typing Indicators** — See when your friend is typing in real time
- **Unread Badge Counts** — Per-conversation unread message counters, sorted by priority
- **Shared Media Gallery** — Browse all images shared in a conversation with a full-screen lightbox
- **Online / Offline Status** — Live presence tracking with last-seen timestamps
- **Push Notifications** — In-app toast notifications for new messages and friend events
- **Dark / Light Mode** — Smooth theme toggle with system preference detection and persistence
- **JWT Authentication** — Secure HttpOnly cookie-based auth with protected routes
- **Image Upload** — Base64 image support for profile pictures and in-chat media
- **Emoji Picker** — Inline emoji selector powered by `emoji-picker-react`

---

## 🧱 Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 18 | UI framework |
| Redux Toolkit | Global state management |
| React Router v6 | Client-side routing |
| Socket.io-client | Real-time WebSocket client |
| Axios | HTTP API requests |
| Tailwind CSS | Utility-first styling |
| React Hook Form | Form handling & validation |
| React Toastify | Toast notifications |
| Lucide React | Icon library |
| emoji-picker-react | Emoji selector |

### Backend
| Technology | Purpose |
|---|---|
| Node.js + Express | REST API server |
| Socket.io | WebSocket server |
| MongoDB + Mongoose | Database & ODM |
| JWT | Authentication tokens |
| bcrypt | Password hashing |
| cookie-parser | HttpOnly cookie handling |
| express-validator | Input validation |

---

## 📁 Project Structure

```
project/
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── Messenger.jsx       # Main app shell, socket init
│       │   ├── ChatArea.jsx        # Message thread & input
│       │   ├── FriendsList.jsx     # Sidebar with friend list
│       │   ├── AboutPanel.jsx      # Friend info + shared media
│       │   ├── AddFriendModal.jsx  # Discover & add new friends
│       │   ├── NotificationsPanel.jsx
│       │   ├── ImageGallery.jsx    # Full-screen lightbox
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   └── ThemeToggle.jsx
│       ├── features/
│       │   ├── userSlice.js
│       │   ├── chatSlice.js
│       │   ├── friendshipSlice.js
│       │   ├── notificationSlice.js
│       │   └── themeSlice.js
│       ├── utils/
│       │   └── socket.js           # Socket singleton
│       ├── store/
│       │   └── index.js
│       ├── ProtectedRoute.jsx
│       ├── AuthRoute.jsx
│       └── App.jsx
│
└── backend/
    ├── config/
    │   └── database.js
    ├── controllers/
    │   ├── userController.js
    │   ├── messageController.js
    │   ├── friendshipController.js
    │   └── notificationController.js
    ├── models/
    │   ├── User.js
    │   ├── Message.js
    │   ├── Friendship.js
    │   └── Notification.js
    ├── routes/
    │   ├── userRoutes.js
    │   ├── messageRoutes.js
    │   ├── friendshipRoutes.js
    │   └── notificationRoutes.js
    ├── middleware/
    │   ├── authMiddleware.js
    │   ├── errorMiddleware.js
    │   └── validationMiddleware.js
    ├── socket/
    │   └── socketHandler.js
    └── server.js
```

---

## ⚙️ Getting Started

### Prerequisites

- Node.js ≥ 18.x
- MongoDB Atlas account or local MongoDB instance
- npm or yarn

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/chatsync.git
cd chatsync
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `config/config.env` file:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/chatsync
JWT_SECRET=your_super_secret_key_here
NODE_ENV=development
```

Start the backend server:

```bash
npm run dev     # with nodemon
# or
node server.js
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173` and connects to the backend at `http://localhost:5000`.

---

## 🔌 Socket.io Events

### Client → Server

| Event | Payload | Description |
|---|---|---|
| `user-online` | `userId` | Register user as online |
| `send-message` | `{ senderId, receiverId, text, image }` | Send a message |
| `typing-start` | `{ senderId, receiverId }` | Notify typing started |
| `typing-stop` | `{ senderId, receiverId }` | Notify typing stopped |
| `mark-as-read` | `{ messageIds, userId }` | Mark messages as read |
| `friend-request-sent` | `{ recipientId, notification }` | Notify recipient of request |
| `friend-request-accepted` | `{ requesterId, notification, friendship }` | Notify requester of acceptance |

### Server → Client

| Event | Description |
|---|---|
| `receive-message` | Incoming message for the recipient |
| `message-sent` | Message delivery confirmation for sender |
| `user-status-change` | Online/offline status update |
| `user-typing` | Friend started typing |
| `user-stopped-typing` | Friend stopped typing |
| `message-read` | Read receipt for sender |
| `new-notification` | Friend request or acceptance notification |
| `friendship-accepted` | Friendship confirmed |

---

## 🔐 API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/register` | ❌ | Register new user |
| POST | `/api/login` | ❌ | Login |
| POST | `/api/logout` | ❌ | Logout & clear cookie |
| GET | `/api/me` | ✅ | Get current user |

### Messages
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/messages/send` | ✅ | Send a message |
| GET | `/api/messages/:userId` | ✅ | Get conversation |
| GET | `/api/messages/unread/counts` | ✅ | Get unread counts per friend |
| GET | `/api/messages/:userId/media` | ✅ | Get shared media |
| PUT | `/api/messages/read` | ✅ | Mark messages as read |
| DELETE | `/api/messages/:messageId` | ✅ | Delete a message |

### Friends
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/friends/request` | ✅ | Send friend request |
| POST | `/api/friends/accept` | ✅ | Accept friend request |
| POST | `/api/friends/reject` | ✅ | Reject friend request |
| GET | `/api/friends` | ✅ | Get friends list |
| GET | `/api/friends/pending` | ✅ | Get pending requests |
| GET | `/api/friends/non-friends` | ✅ | Discover new people |
| DELETE | `/api/friends/:friendshipId` | ✅ | Remove friend |

### Notifications
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/notifications` | ✅ | Get all notifications |
| PUT | `/api/notifications/read` | ✅ | Mark one as read |
| PUT | `/api/notifications/read-all` | ✅ | Mark all as read |
| DELETE | `/api/notifications/:id` | ✅ | Delete notification |

---

## 🛡️ Security Highlights

- Passwords hashed with **bcrypt** (10 salt rounds)
- JWTs stored in **HttpOnly cookies** — not accessible via JavaScript
- All private routes protected by `authMiddleware`
- Friend-only messaging enforced on both REST and Socket layers
- CORS restricted to the frontend origin with `credentials: true`

---

## 🎨 UI & Theming

- Built with **Tailwind CSS** using a custom design system
- Glass-morphism UI with animated background blobs
- **Dark/Light mode** toggle with `localStorage` persistence and `prefers-color-scheme` detection
- Smooth CSS transitions throughout
- Responsive layout with sidebar + chat panel + info panel

---

## 📦 Key Redux State Shape

```js
{
  user:         { _id, username, email, image, status, error },
  chat:         { conversations, onlineUsers, typingUsers, unreadCounts, lastMessages },
  friendship:   { friends, pendingRequests, nonFriends, status },
  notification: { notifications, unreadCount, status },
  theme:        { mode, colors }
}
```

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you'd like to change.

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 👤 Amjad Ibrahim

Built with ❤️ using the MERN Stack + Socket.io

> ⭐ If you found this project helpful, please give it a star on GitHub!
