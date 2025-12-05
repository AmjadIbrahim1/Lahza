// frontend/src/components/ChatArea.jsx
import React, { useState, useRef, useEffect } from "react";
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
  PlusCircle,
  Gift,
  Phone,
  Video,
  MessageCircle,
  Check,
  CheckCheck,
} from "lucide-react";
import Picker from "emoji-picker-react";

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
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // ✅ جلب المحادثة عند فتح Chat
  useEffect(() => {
    if (currentFriend?._id) {
      dispatch(fetchConversation(currentFriend._id));
      dispatch(clearUnreadCount(currentFriend._id));
    }
  }, [currentFriend?._id, dispatch]);

  // ✅ Mark messages as read بعد تحميل الرسائل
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

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // إرسال رسالة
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

      // Stop typing
      if (isUserTyping) {
        socket.emit("typing-stop", {
          senderId: currentUserId,
          receiverId: currentFriend._id,
        });
        setIsUserTyping(false);
      }
    }

    // إرسال الصور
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
  };

  // Typing indicator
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

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Stop typing after 2 seconds of inactivity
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

  const handleSendImage = (img) => {
    if (!socket) return;

    const messageData = {
      senderId: currentUserId,
      receiverId: currentFriend._id,
      text: "",
      image: img,
    };
    socket.emit("send-message", messageData);
    setSelectedImages(selectedImages.filter((i) => i !== img));
  };

  const handleCancelImage = (img) => {
    setSelectedImages(selectedImages.filter((i) => i !== img));
  };

  if (!currentFriend) return null;

  const displayName = currentFriend.username || currentFriend.name || "Friend";
  const displayImage =
    currentFriend.image || userImage || "https://picsum.photos/40";

  // Online status
  const isOnline = onlineStatus?.isOnline || false;
  const lastSeen = onlineStatus?.lastSeen
    ? new Date(onlineStatus.lastSeen).toLocaleString()
    : "";

  return (
    <div className="flex-1 flex flex-col min-h-0 transition-all duration-300">
      {/* Header */}
      <div
        className="p-4 border-b bg-purple-50 dark:bg-purple-50 border-violet-200 dark:border-purple-200 flex items-center justify-between cursor-pointer"
        onClick={toggleAbout}
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={displayImage}
              className="w-10 h-10 rounded-full object-cover"
              alt={displayName}
            />
            {isOnline && (
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
            )}
          </div>
          <div>
            <h2 className="font-semibold text-lg text-purple-900 dark:text-purple-900">
              {displayName}
            </h2>
            <span className="text-sm text-purple-600 dark:text-purple-300">
              {isOnline ? "Online" : `Last seen: ${lastSeen}`}
            </span>
          </div>
        </div>
        <div className="flex gap-3 text-purple-900 dark:text-purple-900">
          <Phone
            className="cursor-pointer hover:text-violet-600 dark:hover:text-violet-300"
            size={20}
          />
          <Video
            className="cursor-pointer hover:text-violet-600 dark:hover:text-violet-300"
            size={20}
          />
          <MessageCircle
            className="cursor-pointer hover:text-violet-600 dark:hover:text-violet-300"
            size={20}
          />
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 min-h-0 bg-violet-50">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-purple-400">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.sender?._id === currentUserId;
            return (
              <div
                key={msg._id || msg.id}
                className={`px-4 py-2 rounded-xl max-w-xs break-words ${
                  isMine
                    ? "self-end bg-violet-300 dark:bg-purple-600 text-purple-900 dark:text-purple-100 shadow"
                    : "self-start bg-white dark:bg-purple-50 border border-violet-200 dark:border-purple-200 text-purple-900 dark:text-purple-900"
                }`}
              >
                {msg.text && <p>{msg.text}</p>}
                {msg.image && (
                  <img
                    src={msg.image}
                    className="mt-2 rounded-lg max-w-full"
                    alt="message"
                  />
                )}
                <div className="flex items-center justify-end gap-1 mt-1">
                  <span className="text-xs opacity-70">
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  {isMine && (
                    <>
                      {msg.isRead ? (
                        <CheckCheck size={14} className="text-blue-500" />
                      ) : (
                        <Check size={14} className="opacity-70" />
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="self-start bg-white px-4 py-2 rounded-xl border border-violet-200">
            <div className="flex gap-1">
              <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></span>
              <span
                className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"
                style={{ animationDelay: "0.2s" }}
              ></span>
              <span
                className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"
                style={{ animationDelay: "0.4s" }}
              ></span>
            </div>
          </div>
        )}

        {selectedImages.length > 0 && (
          <div className="flex gap-2 mt-2 flex-wrap">
            {selectedImages.map((img, index) => (
              <div key={index} className="flex flex-col items-center gap-1">
                <img
                  src={img}
                  className="w-24 h-24 object-cover rounded-lg border border-violet-200"
                  alt="preview"
                />
                <div className="flex gap-1">
                  <button
                    className="px-2 py-1 bg-green-500 text-white rounded text-sm"
                    onClick={() => handleSendImage(img)}
                  >
                    Send
                  </button>
                  <button
                    className="px-2 py-1 bg-red-500 text-white rounded text-sm"
                    onClick={() => handleCancelImage(img)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-violet-200 dark:border-purple-200 bg-purple-50 dark:bg-purple-50 flex items-center gap-2">
        <div className="flex gap-2 relative">
          <label className="p-2 bg-violet-100 dark:bg-purple-600 rounded-lg cursor-pointer hover:bg-violet-200 transition">
            <Image size={20} />
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>

          <button
            className="p-2 bg-violet-100 dark:bg-purple-600 rounded-lg hover:bg-violet-200 transition"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          >
            <Smile size={20} />
          </button>
          {showEmojiPicker && (
            <div className="absolute bottom-12 left-0 z-50">
              <Picker onEmojiClick={handleEmojiClick} />
            </div>
          )}

          <button className="p-2 bg-violet-100 dark:bg-purple-600 rounded-lg hover:bg-violet-200 transition">
            <PlusCircle size={20} />
          </button>
          <button className="p-2 bg-violet-100 dark:bg-purple-600 rounded-lg hover:bg-violet-200 transition">
            <Gift size={20} />
          </button>
        </div>

        <input
          type="text"
          value={input}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          placeholder="Type a message..."
          className="flex-1 px-4 py-3 border border-violet-200 dark:border-purple-200 rounded-xl outline-none bg-white text-purple-900 dark:text-purple-900 placeholder-purple-300 dark:placeholder-purple-200"
        />

        <button
          onClick={handleSend}
          className="p-3 bg-violet-300 dark:bg-purple-600 rounded-xl text-purple-900 dark:text-purple-100 hover:bg-violet-400 transition"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}
