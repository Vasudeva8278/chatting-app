import { useState, useEffect, useRef } from "react";
import { Socket } from "socket.io-client";
import UserListItem from "./UserListItem";
import ChatHeader from "./ChatHeader";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";

interface User {
  _id: string;
  name: string;
  moblieNumber: string;
}

interface Message {
  _id: string;
  message: string;
  senderId: string;
  receiverId: string;
  createdAt: string | Date;
}

interface ChatProps {
  token: string;
  currentUser: User;
  socket: Socket;
}

export default function ChatInterface({ token, currentUser, socket }: ChatProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  /* ---------------- LOAD USERS ONCE ---------------- */
  useEffect(() => {
    loadUsers();
  }, []);

  /* ---------------- SOCKET LISTENER (ATTACHED ONCE) ---------------- */
  useEffect(() => {
    if (!socket) return;

    const handleIncomingMessage = (data: any) => {
      if (!selectedUser) return;

      const incomingSenderId = String(data.senderId);
      const selectedUserId = String(selectedUser._id);
      const currentUserId = String(currentUser._id);

      // Accept message ONLY from currently opened chat user
      if (incomingSenderId === selectedUserId) {
        const newMsg: Message = {
          _id: Date.now().toString(),
          message: data.message,
          senderId: incomingSenderId,
          receiverId: currentUserId,
          createdAt: new Date(),
        };

        setMessages((prev) => [...prev, newMsg]);
      }
    };

    socket.on("receive_message", handleIncomingMessage);

    return () => {
      socket.off("receive_message", handleIncomingMessage);
    };
  }, [socket, selectedUser]); // 🚨 DO NOT add currentUser

  /* ---------------- SCROLL TO LAST MESSAGE ---------------- */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* ---------------- LOAD USER LIST ---------------- */
  const loadUsers = async () => {
    try {
      const res = await fetch("/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (res.ok) {
        const filtered = data.Users.filter(
          (u: User) => u._id !== currentUser._id
        );
        setUsers(filtered);
      }
    } catch (err) {
      console.error("Error loading users:", err);
    }
  };

  /* ---------------- SELECT A USER ---------------- */
  const selectUser = async (user: User) => {
    setSelectedUser(user);
    setMessages([]);

    const roomId = [currentUser._id, user._id].sort().join("_");
    socket.emit("join_room", roomId);

    await loadMessages(user._id);
  };

  /* ---------------- LOAD CHAT HISTORY ---------------- */
  const loadMessages = async (receiverId: string) => {
    try {
      const res = await fetch(`/api/message/receive?receiverId=${receiverId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (res.ok) {
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error("Error loading messages:", err);
    }
  };

  /* ---------------- SEND MESSAGE ---------------- */
  const sendMessage = async (text: string) => {
    if (!selectedUser || !text.trim()) return;

    try {
      const res = await fetch("/api/message/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          receiverId: selectedUser._id,
          message: text.trim(),
        }),
      });

      // DO NOT manually push your own message here
      // Socket server will emit receive_message and update UI
    } catch (err) {
      console.error("Send message error:", err);
    }
  };

  /* ---------------- UI ---------------- */
  return (
    <div className="flex h-screen bg-[#e5ddd5]">

      {/* LEFT SIDEBAR */}
      <div className="w-[350px] bg-white border-r">
        <div className="bg-[#075e54] px-5 py-4 text-white">
          <h2 className="text-xl font-semibold">Users</h2>
        </div>

        <div className="overflow-y-auto">
          {users.map((u) => (
            <UserListItem
              key={u._id}
              name={u.name || u.moblieNumber}
              mobileNumber={u.moblieNumber}
              isActive={selectedUser?._id === u._id}
              onClick={() => selectUser(u)}
            />
          ))}
        </div>
      </div>

      {/* CHAT AREA */}
      <div className="flex-1 flex flex-col">
        {selectedUser ? (
          <>
            <ChatHeader recipientName={selectedUser.name || selectedUser.moblieNumber} />

            <div className="flex-1 overflow-y-auto px-2 py-4">
              {messages.map((msg) => {
                const isOwn = msg.senderId === currentUser._id;

                return (
                  <ChatMessage
                    key={msg._id}
                    message={msg.message}
                    isOwn={isOwn}
                    senderName={
                      isOwn
                        ? currentUser.moblieNumber
                        : selectedUser.moblieNumber
                    }
                    timestamp={new Date(msg.createdAt)}
                  />
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <ChatInput onSend={sendMessage} />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Select a user to start chatting
          </div>
        )}
      </div>
    </div>
  );
}
