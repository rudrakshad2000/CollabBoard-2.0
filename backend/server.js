const http = require('http');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const initializeWhiteboardSocket = require('./sockets/whiteboardSocket');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);

// Cross-Origin Resource Sharing configuration
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(
  cors({
    origin: '*', // Allow development flexibility or lock to clientUrl
    credentials: true,
  })
);

// Express Body Parsers (allow large JSON payload for export snapshots and batch syncing)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health Check Route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    app: 'CollabBoard Real-Time Whiteboard API',
    timestamp: new Date().toISOString(),
  });
});

// Mount REST API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/whiteboards', require('./routes/whiteboardRoutes'));
app.use('/api/whiteboards/:roomId/elements', require('./routes/elementRoutes'));

// Socket.IO Setup
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
  transports: ['websocket', 'polling'],
});

// Initialize Whiteboard real-time events
initializeWhiteboardSocket(io);

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`[CollabBoard Server] Running on http://localhost:${PORT}`);
  console.log(`[CollabBoard Sockets] Socket.IO server initialized`);
});
