const setupSocket = (io) => {
  const userSocketMap = {};

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // ------------------------------
    // REGISTER USER SOCKET
    // ------------------------------
    socket.on("register_user", (userId) => {
      userSocketMap[userId] = socket.id;
      console.log("✔ Mapped User:", userId, "→ Socket:", socket.id);

      // Join user personal room (for notifications)
      socket.join(String(userId));
    });

    // ------------------------------
    // JOIN PRIVATE CHAT ROOM
    // ------------------------------
    socket.on("join_room", (roomId) => {
      if (!roomId.includes("_")) {
        console.log("❌ Invalid Room ID (ignored):", roomId);
        return;
      }

      socket.join(roomId);
      console.log(`✔ User ${socket.id} joined private room ${roomId}`);
    });

    // ------------------------------
    // SEND MESSAGE INSIDE ROOM
    // ------------------------------
    socket.on("send_message", (data) => {
      const { roomId, message, senderId, senderName } = data;

      console.log(`📩 Message to room ${roomId} from ${senderId}`);

      io.to(roomId).emit("receive_message", {
        message,
        senderId,
        senderName: senderName || senderId,
        timestamp: new Date(),
      });
    });

    // ------------------------------
    // PRIVATE DIRECT MESSAGE
    // ------------------------------
    socket.on("private_message", (data) => {
      const { to, message, from, senderName } = data;

      console.log(`📨 Private message: ${from} → ${to}`);

      const receiverSocketId = userSocketMap[to];

      // 1️⃣ Send directly to user (if online)
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("private_message", {
          message,
          from,
          senderName,
          timestamp: new Date(),
        });
      }

      // 2️⃣ Also send inside shared room
      const privateRoom = [String(from), String(to)].sort().join("_");

      io.to(privateRoom).emit("receive_message", {
        message,
        senderId: from,
        senderName,
        timestamp: new Date(),
      });

      console.log(`✔ Delivered to room ${privateRoom}`);
    });

    // ------------------------------
    // DISCONNECT USER
    // ------------------------------
    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
      Object.keys(userSocketMap).forEach((userId) => {
        if (userSocketMap[userId] === socket.id) {
          delete userSocketMap[userId];
          console.log("🗑 Removed mapping for user", userId);
        }
      });
    });
  });
};

module.exports = setupSocket;
