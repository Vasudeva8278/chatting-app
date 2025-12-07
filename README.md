# Real-Time Chat Application

A simple real-time chat application built with Node.js and WebSockets.

## Features

- Real-time messaging using WebSockets
- Modern, responsive UI design
- Auto-reconnection on connection loss
- Username support
- Message timestamps
- Mobile-friendly interface

## Installation

1. Install dependencies:
```bash
npm install
```

## Running the Application

1. Start the server:
```bash
npm start
```

2. Open your browser and navigate to:
```
http://localhost:3000
```

3. Open multiple browser tabs/windows to test the chat functionality

## Development

For development with auto-restart:
```bash
npm run dev
```

## How to Use

1. Enter your name in the username field
2. Type your message in the message input
3. Press Enter or click Send to send the message
4. All connected users will see your message in real-time

## Technical Details

- **Backend**: Node.js with Express and WebSocket (ws library)
- **Frontend**: Vanilla HTML, CSS, and JavaScript
- **Port**: 3000 (configurable via PORT environment variable)

## File Structure

```
├── server.js          # Node.js server with WebSocket handling
├── index.html         # Chat interface HTML page
├── package.json       # Dependencies and scripts
└── README.md         # This file
```

## Browser Compatibility

This application works in all modern browsers that support WebSockets.
