import React, { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addMessage } from "../features/chatSlice";
import {
  Send,
  Image,
  Smile,
  PlusCircle,
  Gift,
  Phone,
  Video,
  MessageCircle,
} from "lucide-react";
import Picker from "emoji-picker-react";

export default function ChatArea({ currentFriend, userImage, toggleAbout }) {
  const dispatch = useDispatch();
  const messages = useSelector(
    (state) => state.chat.conversations[currentFriend._id] || []
  );

  const [input, setInput] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() && selectedImages.length === 0) return;

    if (input.trim()) {
      const textMessage = {
        id: Date.now() + Math.random(),
        text: input,
        sender: "me",
        timestamp: new Date().toISOString(),
      };
      dispatch(
        addMessage({ friendId: currentFriend._id, message: textMessage })
      );
      setInput("");
    }

    selectedImages.forEach((img, index) => {
      const imageMessage = {
        id: Date.now() + Math.random() + index,
        image: img,
        sender: "me",
        timestamp: new Date().toISOString(),
      };
      dispatch(
        addMessage({ friendId: currentFriend._id, message: imageMessage })
      );
    });
    setSelectedImages([]);
  };

  const handleEmojiClick = (emojiData) => {
    setInput((prev) => prev + emojiData.emoji);
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setSelectedImages([...selectedImages, imageUrl]);
      event.target.value = null;
    }
  };

  const handleSendImage = (img) => {
    const imageMessage = {
      id: Date.now() + Math.random(),
      image: img,
      sender: "me",
      timestamp: new Date().toISOString(),
    };
    dispatch(
      addMessage({ friendId: currentFriend._id, message: imageMessage })
    );
    setSelectedImages(selectedImages.filter((i) => i !== img));
  };

  const handleCancelImage = (img) => {
    setSelectedImages(selectedImages.filter((i) => i !== img));
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!currentFriend) return null;

  const displayName = currentFriend.username || currentFriend.name || "Friend";
  const displayImage =
    currentFriend.image || userImage || "https://picsum.photos/40";

  return (
    <div className="flex-1 flex flex-col min-h-0 transition-all duration-300">
      {/* Header */}
      <div
        className="p-4 border-b bg-purple-50 dark:bg-purple-50 border-violet-200 dark:border-purple-200 flex items-center justify-between cursor-pointer"
        onClick={toggleAbout}
      >
        <div className="flex items-center gap-3">
          <img
            src={displayImage}
            className="w-10 h-10 rounded-full"
            alt={displayName}
          />
          <div>
            <h2 className="font-semibold text-lg text-purple-900 dark:text-purple-900">
              {displayName}
            </h2>
            <span className="text-sm text-purple-600 dark:text-purple-300">
              Online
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
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 min-h-0">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-purple-400">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`px-4 py-2 rounded-xl max-w-xs break-words ${
                msg.sender === "me"
                  ? "self-end bg-violet-300 dark:bg-purple-600 text-purple-900 dark:text-purple-100 shadow"
                  : "self-start bg-white dark:bg-purple-50 border border-violet-200 dark:border-purple-200 text-purple-900 dark:text-purple-900"
              }`}
            >
              {msg.text}
              {msg.image && (
                <img
                  src={msg.image}
                  className="mt-2 rounded-lg max-w-full"
                  alt="message"
                />
              )}
            </div>
          ))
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
                    className="px-2 py-1 bg-green-500 text-white rounded"
                    onClick={() => handleSendImage(img)}
                  >
                    Send
                  </button>
                  <button
                    className="px-2 py-1 bg-red-500 text-white rounded"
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
          <label className="p-2 bg-violet-100 dark:bg-purple-600 rounded-lg cursor-pointer">
            <Image size={20} />
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>

          <button
            className="p-2 bg-violet-100 dark:bg-purple-600 rounded-lg"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          >
            <Smile size={20} />
          </button>
          {showEmojiPicker && (
            <div className="absolute bottom-12 left-0 z-50">
              <Picker onEmojiClick={handleEmojiClick} />
            </div>
          )}

          <button className="p-2 bg-violet-100 dark:bg-purple-600 rounded-lg">
            <PlusCircle size={20} />
          </button>
          <button className="p-2 bg-violet-100 dark:bg-purple-600 rounded-lg">
            <Gift size={20} />
          </button>
        </div>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type a message..."
          className="flex-1 px-4 py-3 border border-violet-200 dark:border-purple-200 rounded-xl outline-none bg-violet-50 dark:bg-purple-50 text-purple-900 dark:text-purple-900 placeholder-purple-300 dark:placeholder-purple-200 break-words"
        />

        <button
          onClick={handleSend}
          className="p-3 bg-violet-300 dark:bg-purple-600 rounded-xl text-purple-900 dark:text-purple-100 hover:bg-violet-200 dark:hover:bg-purple-500 transition"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}
