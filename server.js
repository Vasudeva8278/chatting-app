const express = require('express');
const WebSocket = require('ws');
const http = require('http');
const path = require('path');
const cors = require('cors')
const fs = require('fs');
const { Server } = require("socket.io");
const { connectDB } = require("./utils/db.js");
const setupSocket = require("./utils/socketroom.js");
const app = express();
const server = http.createServer(app);
const router = require("./router.js");
// Parse text/plain as JSON


app.use(cors())

app.use(express.text({ type: 'text/plain' }));
app.use((req, res, next) => {
    if (typeof req.body === 'string' && req.headers['content-type'] === 'text/plain') {
        try {
            req.body = JSON.parse(req.body);
        } catch (e) {
            req.body = {};
        }
    }
    next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route (before catch-all)
app.get('/health',(req,res)=>{
    res.status(200).json({message:'Server is healthy'})
})

// API routes (router.js already has /api prefix)
app.use(router);

// Serve static files from dist (built React app)
// If dist doesn't exist, it means the app hasn't been built yet
const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
}

// Connect to MongoDB
connectDB();

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    },
    transports: ['websocket', 'polling']
});

// Make io available globally for use in controllers
global.io = io;

// Setup socket messaging - handles all connection logic
setupSocket(io);

// Serve the React app (SPA fallback) - must be last
app.get('*', (req, res) => {
    const distIndexPath = path.join(__dirname, 'dist', 'index.html');
    if (fs.existsSync(distIndexPath)) {
        res.sendFile(distIndexPath);
    } else {
        // If dist doesn't exist, show a message to build the app
        res.status(500).send(`
            <html>
                <head><title>Build Required</title></head>
                <body style="font-family: Arial; padding: 40px; text-align: center;">
                    <h1>React App Not Built</h1>
                    <p>Please run <code>npm run build</code> to build the React app first.</p>
                    <p>Or run <code>npx vite</code> for development mode.</p>
                </body>
            </html>
        `);
    }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('WebSocket server is ready for connections');
});