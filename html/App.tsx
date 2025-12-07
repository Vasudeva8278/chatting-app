import { useState, useEffect } from "react";
import { io, Socket } from "socket.io-client";
import LoginForm from "./LoginForm";
import OTPForm from "./OTPFrom";
import ChatInterface from "./ChatInterface";

export default function App() {
  const [currentView, setCurrentView] = useState<
    "loading" | "login" | "otp" | "chat"
  >("loading");

  const [mobileNumber, setMobileNumber] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [socket, setSocket] = useState<Socket | null>(null);

  /* ---------------------------------------------------
     RESTORE SESSION ON REFRESH (ONLY ONCE)
  --------------------------------------------------- */
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("currentUser");

    if (storedToken && storedUser) {
      try {
        const userObj = JSON.parse(storedUser);
        setToken(storedToken);
        setCurrentUser(userObj);
        
        // Initialize socket with proper config
        const newSocket = io("http://localhost:3000", {
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 5,
          transports: ["websocket", "polling"],
        });

        newSocket.on("connect", () => {
          console.log("Socket reconnected:", newSocket.id);
          newSocket.emit("join_room", userObj._id);
        });

        newSocket.on("connect_error", (error) => {
          console.error("Socket error:", error);
        });

        setSocket(newSocket);
        setCurrentView("chat");
      } catch (error) {
        console.error("Session restore failed:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("currentUser");
        setCurrentView("login");
      }
    } else {
      setCurrentView("login");
    }
  }, []); // EMPTY dependency array - runs ONCE on mount

  /* ---------------------------------------------------
     LOGIN SUCCESS
  --------------------------------------------------- */
  const handleLoginSuccess = (mobile: string) => {
    setMobileNumber(mobile);
    setCurrentView("otp");
  };

  /* ---------------------------------------------------
     OTP VERIFIED SUCCESSFULLY
  --------------------------------------------------- */
  const handleVerifySuccess = (authToken: string, user: any) => {
    // Save to state
    setToken(authToken);
    setCurrentUser(user);

    // Save session → persist after refresh
    localStorage.setItem("token", authToken);
    localStorage.setItem("currentUser", JSON.stringify(user));

    // Initialize socket with proper config
    const newSocket = io("http://localhost:3000", {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
      transports: ["websocket", "polling"],
    });

    newSocket.on("connect", () => {
      console.log("Socket connected:", newSocket.id);
      newSocket.emit("join_room", user._id);
    });

    newSocket.on("connect_error", (error) => {
      console.error("Socket error:", error);
    });

    setSocket(newSocket);
    setCurrentView("chat");
  };

  /* ---------------------------------------------------
     CLEANUP SOCKET ON UNMOUNT
  --------------------------------------------------- */
  useEffect(() => {
    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [socket]);

  /* ---------------------------------------------------
     UI RENDER
  --------------------------------------------------- */
  if (currentView === "loading") {
    return <div className="p-5 text-center text-gray-500">Loading...</div>;
  }

  return (
    <>
      {currentView === "login" && (
        <LoginForm onLoginSuccess={handleLoginSuccess} />
      )}

      {currentView === "otp" && (
        <OTPForm
          mobileNumber={mobileNumber}
          onVerifySuccess={handleVerifySuccess}
        />
      )}

      {currentView === "chat" &&
        token &&
        currentUser &&
        socket && (
          <ChatInterface
            token={token}
            currentUser={currentUser}
            socket={socket}
          />
        )}
    </>
  );
}