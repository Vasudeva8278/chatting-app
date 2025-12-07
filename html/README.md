# React Chat Application

This folder contains the React/TypeScript frontend components for the chat application.

## Setup Instructions

1. Install dependencies:
```bash
npm install
```

2. Build the React app:
```bash
npm run build
```

3. Start the server:
```bash
npm start
```

## Development

For development with hot reload, you can run Vite dev server:
```bash
npx vite
```

This will start the Vite dev server on port 5173 with proxy to the backend API on port 3000.

## Components

- **App.tsx** - Main application component that manages routing between login, OTP, and chat views
- **LoginForm.tsx** - Login form component that calls `/api/login`
- **OTPFrom.tsx** - OTP verification form that calls `/api/verifyotp`
- **ChatInterface.tsx** - Main chat interface with user list and messages
- **UserListItem.tsx** - Component for displaying users in the sidebar
- **ChatHeader.tsx** - Header component for the chat window
- **ChatMessage.tsx** - Component for displaying individual messages
- **ChatInput.tsx** - Input component for sending messages

## API Integration

All components are integrated with the backend API:
- POST `/api/login` - Send OTP
- POST `/api/verifyotp` - Verify OTP and get token
- GET `/api/users` - Get all users (requires auth token)
- POST `/api/message/send` - Send a message (requires auth token)
- GET `/api/message/receive` - Get messages with a user (requires auth token)

Socket.IO is used for real-time messaging.

