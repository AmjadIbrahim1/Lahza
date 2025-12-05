// frontend/src/components/Messenger.jsx
import { useSelector, useDispatch } from "react-redux";
import React, { useState, useEffect } from "react";
import { initSocket, disconnectSocket } from "../utils/socket";
import {
  receiveMessage,
  updateUserStatus,
  setTyping,
  markMessageAsRead,
  addMessageLocal,
  resetChat,
} from "../features/chatSlice";
import { toast } from "react-toastify";
import FriendsList from "./FriendsList";
import ChatArea from "./ChatArea";
import AboutPanel from "./AboutPanel";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { logoutUserThunk } from "../features/userSlice";

export default function Messenger() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    username,
    image,
    _id: currentUserId,
  } = useSelector((state) => state.user);
  const userImage = image || "https://picsum.photos/40";

  const [currentFriend, setCurrentFriend] = useState(null);
  const [showAbout, setShowAbout] = useState(false);

  // ==================== Socket Initialization ====================
  useEffect(() => {
    if (!currentUserId) return;

    const socket = initSocket(currentUserId);

    socket.on("receive-message", (message) => {
      dispatch(receiveMessage(message));
      if (currentFriend?._id !== message.sender._id) {
        toast.info(`New message from ${message.sender.username}`);
      }
    });

    socket.on("message-sent", (message) => {
      dispatch(addMessageLocal({ friendId: message.receiver._id, message }));
    });

    socket.on("user-status-change", ({ userId, isOnline, lastSeen }) => {
      dispatch(updateUserStatus({ userId, isOnline, lastSeen }));
    });

    socket.on("user-typing", ({ userId }) => {
      dispatch(setTyping({ userId, isTyping: true }));
    });

    socket.on("user-stopped-typing", ({ userId }) => {
      dispatch(setTyping({ userId, isTyping: false }));
    });

    socket.on("message-read", ({ messageId, readAt }) => {
      dispatch(markMessageAsRead({ messageId, readAt }));
    });

    return () => {
      disconnectSocket();
    };
  }, [currentUserId, dispatch]);

  // ==================== Friend Selection ====================
  const handleSelectFriend = (friend) => {
    if (currentFriend?._id === friend._id) {
      setCurrentFriend(null);
      setShowAbout(false);
    } else {
      setCurrentFriend(friend);
      setShowAbout(true);
    }
  };

  const toggleAbout = () => setShowAbout(!showAbout);

  // ==================== Logout ====================
  const handleLogout = async () => {
    try {
      disconnectSocket();
      await dispatch(logoutUserThunk()).unwrap();
      dispatch(resetChat());
      toast.success("Logged out successfully");
      navigate("/login");
    } catch (error) {
      toast.error("Logout failed");
      console.error("Logout error:", error);
    }
  };

  // ==================== Render ====================
  return (
    <div className="w-full h-screen flex bg-violet-50 dark:bg-purple-100 overflow-hidden transition-colors duration-300">
      {/* Left Sidebar */}
      <aside className="w-1/3 max-w-sm bg-white dark:bg-purple-50 border-r border-violet-200 dark:border-purple-200 flex flex-col">
        <div className="p-4 flex items-center justify-between border-b border-violet-200 dark:border-purple-200 bg-purple-50 dark:bg-purple-50">
          <div className="flex items-center gap-3">
            <img
              src={userImage}
              alt="User"
              className="w-10 h-10 rounded-full object-cover"
            />
            <span className="font-semibold text-lg text-purple-900 dark:text-purple-900">
              {username || "User"}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 hover:bg-violet-100 rounded-lg transition-colors"
            title="Logout"
          >
            <LogOut size={20} className="text-purple-900" />
          </button>
        </div>

        <FriendsList
          handleSelectFriend={handleSelectFriend}
          currentFriend={currentFriend}
        />
      </aside>

      {/* Chat + AboutPanel */}
      <div className="flex-1 flex flex-row transition-all duration-300">
        {currentFriend ? (
          <>
            <ChatArea
              currentFriend={currentFriend}
              userImage={userImage}
              toggleAbout={toggleAbout}
            />
            <AboutPanel currentFriend={currentFriend} show={showAbout} />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-purple-700 dark:text-purple-200 text-lg font-semibold">
            No friend selected. Please choose a friend to start chatting.
          </div>
        )}
      </div>
    </div>
  );
}
