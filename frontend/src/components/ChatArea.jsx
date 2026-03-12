// frontend/src/components/ChatArea.jsx
import React, { useState, useRef, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setTyping,
  clearUnreadCount,
  markMessagesAsRead,
  fetchConversation,
} from "../features/chatSlice";
import { getSocket } from "../utils/socket";
import {
  Send,
  Image,
  Smile,
  MoreVertical,
  Check,
  CheckCheck,
  X,
  ZoomIn,
} from "lucide-react";
import Picker from "emoji-picker-react";
import ImageGallery from "./ImageGallery";

export default function ChatArea({ currentFriend, userImage, toggleAbout }) {
  const dispatch = useDispatch();
  const socket = getSocket();
  const currentUserId = useSelector((state) => state.user._id);
  const messages = useSelector(
    (state) => state.chat.conversations[currentFriend._id] || []
  );
  const isTyping = useSelector(
    (state) => state.chat.typingUsers[currentFriend._id]
  );
  const onlineStatus = useSelector(
    (state) => state.chat.onlineUsers[currentFriend._id]
  );

  const [input, setInput] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [isUserTyping, setIsUserTyping] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [galleryInitialIndex, setGalleryInitialIndex] = useState(0);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // ✅ استخراج كل الصور من المحادثة
  const conversationImages = useMemo(() => {
    return messages
      .filter((msg) => msg.image && msg.image.trim() !== "")
      .map((msg) => msg.image);
  }, [messages]);

  useEffect(() => {
    if (currentFriend?._id) {
      dispatch(fetchConversation(currentFriend._id));
      dispatch(clearUnreadCount(currentFriend._id));
    }
  }, [currentFriend?._id, dispatch]);

  useEffect(() => {
    if (currentFriend?._id && messages.length > 0 && socket) {
      const unreadMessages = messages.filter(
        (m) => !m.isRead && m.receiver?._id === currentUserId
      );

      if (unreadMessages.length > 0) {
        const messageIds = unreadMessages.map((m) => m._id);
        socket.emit("mark-as-read", { messageIds, userId: currentUserId });
        dispatch(markMessagesAsRead({ messageIds }));
      }
    }
  }, [messages, currentFriend?._id, currentUserId, socket, dispatch]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!input.trim() && selectedImages.length === 0) return;
    if (!socket) return;

    if (input.trim()) {
      const messageData = {
        senderId: currentUserId,
        receiverId: currentFriend._id,
        text: input,
        image: "",
      };

      socket.emit("send-message", messageData);
      setInput("");

      if (isUserTyping) {
        socket.emit("typing-stop", {
          senderId: currentUserId,
          receiverId: currentFriend._id,
        });
        setIsUserTyping(false);
      }
    }

    selectedImages.forEach((img) => {
      const messageData = {
        senderId: currentUserId,
        receiverId: currentFriend._id,
        text: "",
        image: img,
      };
      socket.emit("send-message", messageData);
    });
    setSelectedImages([]);
    setShowEmojiPicker(false);
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);

    if (!socket) return;

    if (!isUserTyping && e.target.value.length > 0) {
      setIsUserTyping(true);
      socket.emit("typing-start", {
        senderId: currentUserId,
        receiverId: currentFriend._id,
      });
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      if (isUserTyping) {
        setIsUserTyping(false);
        socket.emit("typing-stop", {
          senderId: currentUserId,
          receiverId: currentFriend._id,
        });
      }
    }, 2000);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleEmojiClick = (emojiData) => {
    setInput((prev) => prev + emojiData.emoji);
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImages([...selectedImages, reader.result]);
      };
      reader.readAsDataURL(file);
      event.target.value = null;
    }
  };

  const handleCancelImage = (img) => {
    setSelectedImages(selectedImages.filter((i) => i !== img));
  };

  // ✅ فتح معرض الصور
  const handleImageClick = (imageUrl) => {
    const imageIndex = conversationImages.findIndex((img) => img === imageUrl);
    if (imageIndex !== -1) {
      setGalleryImages(conversationImages);
      setGalleryInitialIndex(imageIndex);
      setGalleryOpen(true);
    }
  };

  if (!currentFriend) return null;

  const displayName = currentFriend.username || currentFriend.name || "Friend";
  const displayImage =
    currentFriend.image ||
    `https://ui-avatars.com/api/?name=${displayName}&background=667eea&color=fff&size=128`;

  const isOnline = onlineStatus?.isOnline || false;
  const lastSeen = onlineStatus?.lastSeen
    ? new Date(onlineStatus.lastSeen).toLocaleString()
    : "";

  return (
    <div className="flex-1 flex flex-col min-h-0 glass-effect">
      {/* Header */}
      <div
        className="p-4 border-b border-white/20 dark:border-slate-700 flex items-center justify-between cursor-pointer backdrop-blur-md"
        onClick={toggleAbout}
        style={{
          background:
            "linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)",
        }}
      >
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={displayImage}
              className="w-12 h-12 rounded-full object-cover border-2 border-white dark:border-slate-700 shadow-lg hover-scale"
              alt={displayName}
            />
            {isOnline && (
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full status-online"></span>
            )}
          </div>
          <div>
            <h2 className="font-bold text-lg text-slate-900 dark:text-cyan-500">
              @{displayName}
            </h2>
            <span className="text-sm text-slate-600 dark:text-slate-400 flex items-center gap-1">
              <span
                className={`w-2 h-2 rounded-full ${
                  isOnline ? "bg-green-500" : "bg-slate-400 dark:bg-slate-600"
                }`}
              ></span>
              {isOnline ? "Active now" : `Last seen: ${lastSeen}`}
            </span>
          </div>
        </div>
        <div className="flex gap-3 text-slate-700 dark:text-slate-300">
          <button className="p-2 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-xl transition-all duration-300">
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-3 min-h-0 bg-gradient-to-b from-white/40 to-white/60 dark:from-slate-900/40 dark:to-slate-900/60">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-pink-400 dark:from-purple-600 dark:to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 opacity-50">
                <Send size={32} className="text-white" />
              </div>
              <p className="text-slate-600 dark:text-cyan-500 font-medium">
                No messages yet
              </p>
              <p className="text-slate-400 dark:text-cyan-500 font-medium">
                Start the conversation!
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isMine = msg.sender?._id === currentUserId;
            return (
              <div
                key={msg._id || msg.id || index}
                className={`flex ${isMine ? "justify-end" : "justify-start"} ${
                  isMine ? "message-right" : "message-left"
                }`}
              >
                <div
                  className={`px-4 py-3 rounded-2xl max-w-xs break-words shadow-md ${
                    isMine
                      ? "bg-gradient-to-br from-purple-500 to-pink-500 text-white"
                      : "bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200"
                  }`}
                >
                  {msg.text && <p className="leading-relaxed">{msg.text}</p>}
                  {msg.image && (
                    <div className="relative group mt-2">
                      <img
                        src={msg.image}
                        className="rounded-xl max-w-full shadow-lg cursor-pointer transition-transform duration-300 hover:scale-105"
                        alt="message"
                        onClick={() => handleImageClick(msg.image)}
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <ZoomIn
                          size={32}
                          className="text-white drop-shadow-lg"
                        />
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-end gap-1.5 mt-2">
                    <span
                      className={`text-xs ${
                        isMine
                          ? "text-white/80"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    {isMine && (
                      <>
                        {msg.isRead ? (
                          <CheckCheck size={16} className="text-blue-200" />
                        ) : (
                          <Check size={16} className="text-white/70" />
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start message-left">
            <div className="bg-white dark:bg-slate-800 px-4 py-3 rounded-2xl shadow-md">
              <div className="flex gap-1.5">
                <span className="w-2 h-2 bg-slate-400 dark:bg-slate-500 rounded-full typing-dot"></span>
                <span className="w-2 h-2 bg-slate-400 dark:bg-slate-500 rounded-full typing-dot"></span>
                <span className="w-2 h-2 bg-slate-400 dark:bg-slate-500 rounded-full typing-dot"></span>
              </div>
            </div>
          </div>
        )}

        {/* Image Previews */}
        {selectedImages.length > 0 && (
          <div className="flex gap-3 flex-wrap p-4 bg-white/60 dark:bg-slate-800/60 rounded-2xl backdrop-blur-sm">
            {selectedImages.map((img, index) => (
              <div key={index} className="relative group">
                <img
                  src={img}
                  className="w-24 h-24 object-cover rounded-xl shadow-lg"
                  alt="preview"
                />
                <button
                  onClick={() => handleCancelImage(img)}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-lg transform hover:scale-110"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-white/20 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex gap-2">
            <label className="p-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl cursor-pointer transition-all duration-300 hover-scale">
              <Image size={20} className="text-slate-700 dark:text-slate-400" />
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>

            <button
              className="p-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition-all duration-300 hover-scale relative"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            >
              <Smile size={20} className="text-slate-700 dark:text-slate-400" />
            </button>
            {showEmojiPicker && (
              <div className="absolute bottom-20 left-4 z-50 shadow-2xl rounded-2xl overflow-hidden">
                <Picker
                  onEmojiClick={handleEmojiClick}
                  theme={
                    document.documentElement.classList.contains("dark")
                      ? "dark"
                      : "light"
                  }
                />
              </div>
            )}
          </div>

          <input
            type="text"
            value={input}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1 px-5 py-3 border-2 border-slate-200 dark:border-slate-700 rounded-2xl outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:border-purple-400 dark:focus:border-purple-500 transition-all duration-300"
          />

          <button
            onClick={handleSend}
            disabled={!input.trim() && selectedImages.length === 0}
            className="p-3 btn-gradient rounded-2xl text-white hover:shadow-lg transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            <Send size={20} />
          </button>
        </div>
      </div>

      {/* Image Gallery */}
      {galleryOpen && (
        <ImageGallery
          images={galleryImages}
          initialIndex={galleryInitialIndex}
          onClose={() => setGalleryOpen(false)}
        />
      )}
    </div>
  );
}
