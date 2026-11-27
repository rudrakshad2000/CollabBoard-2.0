# CollabBoard — Real-Time Collaborative Whiteboard Application

A professional, real-time collaborative whiteboard web application inspired by **Miro** and **FigJam**, engineered with the **MERN Stack** (MongoDB, Express, React, Node.js), **HTML5 Canvas**, and **Socket.IO**.

---

## 1. System Architecture

```
                      +---------------------------------------+
                      |           React Client (SPA)          |
                      |   HTML5 Canvas  •  Vite  •  Bootstrap  |
                      +-------------------+-------------------+
                                          |
                        +-----------------+-----------------+
                        |                                   |
                HTTP / REST (Axios)                 WebSocket (Socket.IO)
                        |                                   |
                        v                                   v
             +--------------------+               +--------------------+
             | Express.js Server  | <-----------> | Socket.IO Server   |
             |  Auth, CRUD APIs   |   In-Memory   | Real-time Sync &   |
             | JWT & Error Guards |   Room State  | Cursor Tracking    |
             +---------+----------+               +---------+----------+
                       |                                    |
                       |       Mongoose Models (ODM)        |
                       +-----------------+------------------+
                                         |
                                         v
                             +-----------------------+
                             |   MongoDB Database    |
                             | users, whiteboards,   |
                             | boardMembers, elements|
                             +-----------------------+
```

### Architectural Highlights
- **Optimistic Client-Side Canvas Rendering**: All user interactions (freehand pencil strokes, shapes, sticky notes, text, movements) update the local HTML5 Canvas instantly, while broadcasting over low-latency Socket.IO channels and persisting asynchronously into MongoDB.
- **Bi-Directional Event Synchronization**: Multiple users in the same room ID draw concurrently with zero page reloads. Cursor positions and freehand pencil trajectories stream in real-time.
- **Stateless JWT Authentication**: Passwords hashed with `bcryptjs` (salt rounds = 10); authorization verified on protected REST endpoints and initial Socket handshake.
- **High-DPI Responsive Canvas**: Auto-adjusts coordinate calculations to match screen bounding rects and device resolutions across desktop, tablet, and mobile screens.

---

## 2. Project Folder Structure

```
CollabBoard/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB Mongoose connection
│   ├── controllers/
│   │   ├── authController.js     # User registration, login & profile lookup
│   │   ├── userController.js     # Profile updates & user discovery
│   │   ├── whiteboardController.js # Whiteboard CRUD, members & snapshots
│   │   └── elementController.js  # Board elements retrieval, batch sync & clear
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT verification & role-based guards
│   │   └── errorMiddleware.js    # Global error & 404 handler
│   ├── models/
│   │   ├── User.js               # User schema with bcrypt password hashing
│   │   ├── Whiteboard.js         # Whiteboard room metadata schema
│   │   ├── BoardMember.js        # Board membership & role relationships
│   │   └── BoardElement.js       # Persistent whiteboard elements & geometries
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth routes
│   │   ├── userRoutes.js         # /api/users routes
│   │   ├── whiteboardRoutes.js   # /api/whiteboards routes
│   │   └── elementRoutes.js      # /api/whiteboards/:roomId/elements routes
│   ├── sockets/
│   │   └── whiteboardSocket.js   # Socket.IO room manager, cursor & element events
│   ├── utils/
│   │   └── generateToken.js      # JWT signing utility
│   ├── .env                      # Environment variables
│   ├── package.json              # Backend dependencies
│   └── server.js                 # Express app & HTTP/Socket server entry point
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/               # Static images & icons
│   │   ├── components/
│   │   │   ├── Navbar.jsx        # Navigation header with live status & avatar
│   │   │   ├── Footer.jsx        # Footer component
│   │   │   ├── ProtectedRoute.jsx# Auth route guard
│   │   │   ├── WhiteboardToolbar.jsx # Floating Miro/FigJam style toolbar
│   │   │   ├── OnlineUsersList.jsx   # Top-right active collaborators avatar stack
│   │   │   ├── LiveCursors.jsx       # Real-time remote pointer tags & labels
│   │   │   └── ShareModal.jsx        # Room link & collaboration invitation modal
│   │   ├── context/
│   │   │   ├── AuthContext.jsx   # User authentication state provider
│   │   │   └── SocketContext.jsx # Socket.IO connection provider
│   │   ├── hooks/
│   │   │   └── useCanvas.js      # Core canvas drawing, history (undo/redo) & tools
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx     # User login
│   │   │   ├── RegisterPage.jsx  # New account registration
│   │   │   ├── DashboardPage.jsx # Whiteboard directory & quick room join
│   │   │   ├── CreateWhiteboardPage.jsx # New whiteboard configuration
│   │   │   ├── WhiteboardPage.jsx       # Collaborative whiteboard workspace
│   │   │   ├── ProfilePage.jsx   # User profile management & password change
│   │   │   └── NotFoundPage.jsx  # 404 handler
│   │   ├── services/
│   │   │   ├── api.js            # Axios instance with JWT interceptor
│   │   │   ├── authService.js    # Authentication API calls
│   │   │   └── whiteboardService.js # Whiteboard & element API calls
│   │   ├── utils/
│   │   │   └── canvasRenderer.js # HTML5 Canvas rendering & hit testing algorithms
│   │   ├── App.jsx               # Application routes & layouts
│   │   ├── index.css             # Floating UI, dot grid canvas & responsive styling
│   │   └── main.jsx              # React DOM root entry
│   ├── index.html                # HTML5 entry with Google Fonts
│   ├── package.json              # Frontend dependencies
│   └── vite.config.js            # Vite build configuration
└── README.md
```

---

## 3. MongoDB Schemas & Relationships

### `User`
- `name`: String (Required, trimmed)
- `email`: String (Required, unique, lowercase, regex validated)
- `password`: String (Required, hashed via `bcryptjs`, hidden by default)
- `role`: Enum `['Admin', 'Collaborator']` (Default: `'Collaborator'`)
- `avatar`: String (DiceBear SVG / URL)
- `bio`: String
- `timestamps`: `createdAt`, `updatedAt`

### `Whiteboard`
- `title`: String (Required, default: `'Untitled Whiteboard'`)
- `description`: String
- `roomId`: String (Required, unique index, e.g. `c7f91a2b-8e3d4c5f`)
- `owner`: ObjectId (Ref: `User`, Required)
- `isPublic`: Boolean (Default: `true`)
- `backgroundColor`: String (Default: `'#ffffff'`)
- `snapshot`: String (Base64 PNG thumbnail)
- `timestamps`: `createdAt`, `updatedAt`

### `BoardMember`
- `boardId`: ObjectId (Ref: `Whiteboard`, Indexed)
- `userId`: ObjectId (Ref: `User`)
- `role`: Enum `['Board Owner', 'Collaborator', 'Admin']`
- `joinedAt`: Date
- Compound unique index: `{ boardId: 1, userId: 1 }`

### `BoardElement`
- `boardId`: ObjectId (Ref: `Whiteboard`, Indexed)
- `elementId`: String (Unique client-generated timestamp ID, Indexed)
- `type`: Enum `['pencil', 'rectangle', 'circle', 'arrow', 'text', 'stickyNote']`
- `points`: `[[Number]]` (Coordinates array for smooth Bézier/quadratic freehand curves)
- `x`, `y`, `width`, `height`: Number
- `strokeColor`: String (Hex)
- `fillColor`: String (Hex / `'transparent'`)
- `strokeWidth`: Number
- `text`: String (For Text & Sticky Note elements)
- `fontSize`: Number
- `fontFamily`: String
- `zIndex`: Number
- `createdBy`: ObjectId (Ref: `User`)
- `updatedBy`: ObjectId (Ref: `User`)
- `isDeleted`: Boolean (Soft deletion for real-time eraser & undo safety)
- Compound index: `{ boardId: 1, isDeleted: 1 }`

---

## 4. REST API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new user & return JWT | Public |
| `POST` | `/api/auth/login` | Authenticate user & return JWT | Public |
| `GET` | `/api/auth/me` | Fetch currently authenticated user | Private (Bearer JWT) |

### Users (`/api/users`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `PUT` | `/api/users/profile` | Update user name, bio, avatar, or password | Private |
| `GET` | `/api/users` | List or search users by query | Private |

### Whiteboards (`/api/whiteboards`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/whiteboards` | Create a new whiteboard with auto-generated roomId | Private |
| `GET` | `/api/whiteboards` | Get all whiteboards owned by or shared with user | Private |
| `GET` | `/api/whiteboards/room/:roomId` | Get board metadata, member list, and role | Private |
| `PUT` | `/api/whiteboards/:id` | Update board title, description, or background | Private (Owner/Admin) |
| `DELETE`| `/api/whiteboards/:id` | Delete whiteboard and cascade delete its elements | Private (Owner/Admin) |
| `POST` | `/api/whiteboards/:id/snapshot` | Save canvas preview snapshot image | Private |

### Elements (`/api/whiteboards/:roomId/elements`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/whiteboards/:roomId/elements` | Get all active elements of a board | Private |
| `POST` | `/api/whiteboards/:roomId/elements/batch` | Bulk sync elements array into MongoDB | Private |
| `DELETE`| `/api/whiteboards/:roomId/elements` | Clear all elements from board | Private |

---

## 5. Socket.IO Real-Time Event Architecture

| Event Name | Direction | Payload | Description |
|---|---|---|---|
| `join-room` | Client &rarr; Server | `{ roomId, user }` | Joins socket to `room_${roomId}`, registers online user |
| `room-users-update`| Server &rarr; Client | `Array<User>` | Emits array of active online room collaborators |
| `cursor-move` | Client &rarr; Server | `{ roomId, x, y }` | Transmits mouse pointer coordinates |
| `cursor-update` | Server &rarr; Peers | `{ socketId, user, x, y }` | Broadcasts cursor coordinates to all other room peers |
| `draw-stream` | Client &rarr; Server | `{ roomId, element }` | In-progress pencil stroke points stream for ultra-low latency |
| `draw-stream-update`| Server &rarr; Peers | `{ element, senderId }` | Renders pencil stroke immediately on peers' canvases |
| `element-create` | Client &rarr; Server | `{ roomId, element }` | Confirms finalized element (shape, sticky, text, pencil) |
| `element-created`| Server &rarr; Peers | `element` | Adds finalized element to peers' local states |
| `element-update` | Client &rarr; Server | `{ roomId, element }` | Sends moved, resized, or recolored element |
| `element-updated`| Server &rarr; Peers | `element` | Replaces element in peers' canvases |
| `element-delete` | Client &rarr; Server | `{ roomId, elementId }` | Deletes element via eraser or backspace key |
| `element-deleted`| Server &rarr; Peers | `elementId` | Removes element from peers' canvases |
| `canvas-clear` | Client &rarr; Server | `{ roomId }` | Clears all board elements |
| `canvas-cleared` | Server &rarr; Peers | &mdash; | Clears canvas on all connected clients |
| `user-left` | Server &rarr; Peers | `{ socketId, user }` | Removes collaborator cursor on disconnection |

---

## 6. Whiteboard Tools & Keyboard Shortcuts

- **Select Tool (`V`)**: Click any element to select and view bounding anchors; drag to reposition across the canvas.
- **Pencil Tool (`P`)**: Freehand smooth sketch with quadratic curve smoothing.
- **Eraser Tool (`E`)**: Click or drag over any element to erase it in real-time.
- **Rectangle Tool (`R`)**: Draw rectangular boxes with stroke color and optional fill color.
- **Circle Tool (`C`)**: Draw circles and ellipses with stroke and fill colors.
- **Arrow Tool (`A`)**: Draw directional arrows with crisp arrowheads.
- **Text Tool (`T`)**: Click to place text labels on the canvas.
- **Sticky Notes (`S`)**: Add square sticky note cards with realistic corner fold and cursive handwriting font.
- **Color Palette & Custom Color**: 8 instant palette swatches + native color picker.
- **Brush Stroke Width**: 2px, 4px, 8px, and 14px thickness options.
- **Undo (`Ctrl + Z`) & Redo (`Ctrl + Y` / `Ctrl + Shift + Z`)**: Reversible canvas operations.
- **Clear Canvas**: Wipe board with confirmation modal.
- **Export PNG**: High-resolution PNG export with white background download.
- **Share**: One-click room link copy modal.

---

## 7. Windows CMD Installation & Execution Guide

### Prerequisites
1. **Node.js**: Ensure Node.js v18+ and npm are installed.
   ```cmd
   node -v
   npm -v
   ```
2. **MongoDB**: Ensure MongoDB is running locally (e.g. via MongoDB Community Server or MongoDB Atlas).
   ```cmd
   mongod --version
   ```

### Step 1: Open First Windows CMD Window (Backend Server)
```cmd
cd /d "d:\CollabBoard – Master AI Development\backend"
npm install
npm run dev
```
*(The backend will start on `http://localhost:5000` and establish MongoDB connection).*

### Step 2: Open Second Windows CMD Window (Frontend Client)
```cmd
cd /d "d:\CollabBoard – Master AI Development\frontend"
npm install
npm run dev
```
*(The frontend will start on `http://localhost:5173`).*

### Step 3: Experience Real-Time Collaboration
1. Open `http://localhost:5173` in **Chrome Browser 1**.
2. Click **Register** & create an account (e.g., Alice).
3. Click **New Whiteboard**, give it a title (e.g., "Architecture Brainstorming"), and launch.
4. Click the **Share** button in the top toolbar and copy the shareable link.
5. Open an **Incognito / Second Browser Window (Chrome / Edge / Firefox)** at `http://localhost:5173`.
6. Register as User 2 (e.g., Bob), paste the whiteboard URL, and join the room.
7. Move the mouse and draw on User 1's window: User 2 immediately sees the live cursor tag, pencil strokes, shapes, and sticky notes appearing in real-time!
