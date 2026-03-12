// frontend/src/components/AboutPanel.jsx
import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { User, Clock, Star, Image as ImageIcon, X, ZoomIn } from "lucide-react";
import ImageGallery from "./ImageGallery";

export default function AboutPanel({ currentFriend, show }) {
  const [sharedMedia, setSharedMedia] = useState([]);
  const [loading, setLoading] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryInitialIndex, setGalleryInitialIndex] = useState(0);
  const onlineStatus = useSelector(
    (state) => state.chat.onlineUsers[currentFriend?._id]
  );

  useEffect(() => {
    if (show && currentFriend?._id) {
      fetchSharedMedia();
    }
  }, [show, currentFriend?._id]);

  const fetchSharedMedia = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `/api/messages/${currentFriend._id}/media`,
        { withCredentials: true }
      );
      setSharedMedia(response.data.media);
    } catch (err) {
      console.error("Failed to fetch shared media:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageClick = (index) => {
    setGalleryInitialIndex(index);
    setGalleryOpen(true);
  };

  if (!show || !currentFriend) return null;

  const friendImage =
    currentFriend.image ||
    `https://ui-avatars.com/api/?name=${currentFriend.username}&background=667eea&color=fff&size=200`;

  const isOnline = onlineStatus?.isOnline || false;
  const lastSeen = onlineStatus?.lastSeen
    ? new Date(onlineStatus.lastSeen).toLocaleString()
    : "";

  const mediaImages = sharedMedia.map((media) => media.image);

  return (
    <div className="w-80 glass-effect border-l border-white/20 dark:border-slate-800 overflow-y-auto transition-all duration-300">
      {/* Header with gradient background */}
      <div
        className="relative h-32"
        style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        }}
      >
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-white text-center">
            <Star size={24} className="mx-auto mb-2 opacity-80" />
            <h3 className="font-bold text-lg">Contact Info</h3>
          </div>
        </div>
      </div>

      {/* Profile Section */}
      <div className="p-6 -mt-16 relative z-10">
        <div className="flex flex-col items-center">
          <div className="relative mb-4 float-animation">
            <img
              src={friendImage}
              className="w-28 h-28 rounded-full border-4 border-white dark:border-slate-800 shadow-xl object-cover"
              alt={currentFriend.username}
            />
            <div
              className={`absolute bottom-2 right-2 w-6 h-6 border-3 border-white dark:border-slate-800 rounded-full ${
                isOnline ? "bg-green-500 status-online" : "bg-slate-400"
              }`}
            ></div>
          </div>

          <h3 className="text-2xl font-bold text-slate-900 dark:text-cyan-500 mb-1">
            @{currentFriend.username}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
            {isOnline ? "Active now" : `Last seen: ${lastSeen}`}
          </p>
        </div>
      </div>

      {/* Info Cards */}
      <div className="px-6 pb-6 space-y-3">
        {/* Username Card */}
        <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm rounded-2xl p-4 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-all duration-300 card-hover">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-xl">
              <User
                size={20}
                className="text-purple-600 dark:text-purple-400"
              />
            </div>
            <div className="flex-1">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">
                Username
              </p>
              <p className="text-slate-900 dark:text-cyan-500 font-semibold">
                @{currentFriend.username}
              </p>
            </div>
          </div>
        </div>

        {/* Status Card */}
        <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm rounded-2xl p-4 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-all duration-300 card-hover">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-xl">
              <Clock size={20} className="text-green-600 dark:text-green-400" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">
                Status
              </p>
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isOnline
                      ? "bg-green-500 status-online"
                      : "bg-slate-400 dark:bg-slate-600"
                  }`}
                ></span>
                <p className="text-slate-900 dark:text-cyan-500 font-semibold">
                  {isOnline ? "Active now" : "Offline"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="px-6 pb-6">
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 rounded-2xl p-5">
          <h4 className="font-bold text-slate-900 dark:text-cyan-500 mb-3 flex items-center gap-2">
            <Star size={18} className="text-purple-600 dark:text-purple-400" />
            About
          </h4>
          <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
            Connected as friends. Send messages and share moments together!
          </p>
        </div>
      </div>

      {/* Shared Media Section */}
      <div className="px-6 pb-6">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-bold text-slate-900 dark:text-cyan-500 flex items-center gap-2">
            <ImageIcon
              size={18}
              className="text-purple-600 dark:text-purple-400"
            />
            Shared Media
          </h4>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {sharedMedia.length} items
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="spinner w-8 h-8 rounded-full border-2"></div>
          </div>
        ) : sharedMedia.length === 0 ? (
          <div className="text-center py-8">
            <ImageIcon
              size={32}
              className="mx-auto text-slate-300 dark:text-slate-600 mb-2"
            />
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              No shared media yet
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {sharedMedia.map((media, index) => (
              <div
                key={media.id}
                className="aspect-square rounded-xl overflow-hidden cursor-pointer group relative shadow-md"
                onClick={() => handleImageClick(index)}
              >
                <img
                  src={media.image}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  alt="Shared media"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
                  <ZoomIn
                    size={24}
                    className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 drop-shadow-lg"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Image Gallery */}
      {galleryOpen && (
        <ImageGallery
          images={mediaImages}
          initialIndex={galleryInitialIndex}
          onClose={() => setGalleryOpen(false)}
        />
      )}
    </div>
  );
}
