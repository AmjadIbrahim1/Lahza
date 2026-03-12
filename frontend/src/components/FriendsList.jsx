// frontend/src/components/FriendsList.jsx
import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchFriends } from "../features/friendshipSlice";
import { Search, Users } from "lucide-react";

export default function FriendsList({ handleSelectFriend, currentFriend }) {
  const dispatch = useDispatch();
  const { friends, status } = useSelector((state) => state.friendship);
  const { username } = useSelector((state) => state.user);
  const unreadCounts = useSelector((state) => state.chat.unreadCounts);
  const onlineUsers = useSelector((state) => state.chat.onlineUsers);
  const lastMessages = useSelector((state) => state.chat.lastMessages);
  const [search, setSearch] = useState("");

  useEffect(() => {
    dispatch(fetchFriends());
  }, [dispatch]);

  // ✅ ترتيب الأصدقاء حسب: رسائل غير مقروءة أولاً، ثم آخر رسالة
  const sortedFriends = useMemo(() => {
    return [...friends].sort((a, b) => {
      const unreadA = unreadCounts[a._id] || 0;
      const unreadB = unreadCounts[b._id] || 0;
      const lastMsgA = lastMessages[a._id];
      const lastMsgB = lastMessages[b._id];

      // 1️⃣ الأولوية للرسائل غير المقروءة
      if (unreadA > 0 && unreadB === 0) return -1; // A له رسائل غير مقروءة
      if (unreadB > 0 && unreadA === 0) return 1; // B له رسائل غير مقروءة

      // 2️⃣ إذا كان الاثنين لديهم رسائل غير مقروءة، رتب حسب آخر رسالة
      if (unreadA > 0 && unreadB > 0) {
        if (lastMsgA && lastMsgB) {
          return new Date(lastMsgB.timestamp) - new Date(lastMsgA.timestamp);
        }
      }

      // 3️⃣ إذا لم يكن لديهم رسائل غير مقروءة، رتب حسب آخر رسالة
      if (lastMsgA && lastMsgB) {
        return new Date(lastMsgB.timestamp) - new Date(lastMsgA.timestamp);
      }

      // 4️⃣ إذا كان أحدهما فقط لديه رسائل
      if (lastMsgA) return -1;
      if (lastMsgB) return 1;

      // 5️⃣ إذا لم يكن لديهم رسائل، رتب حسب الاسم
      return a.username.localeCompare(b.username);
    });
  }, [friends, lastMessages, unreadCounts]);

  const filteredFriends = sortedFriends.filter((friend) =>
    friend.username.toLowerCase().includes(search.toLowerCase())
  );

  // ✅ دالة لتنسيق آخر رسالة
  const formatLastMessage = (friendId) => {
    const lastMsg = lastMessages[friendId];
    if (!lastMsg) return "No messages yet";

    const text = lastMsg.text || "Image";
    return text.length > 30 ? text.substring(0, 30) + "..." : text;
  };

  // ✅ دالة لتنسيق الوقت
  const formatTime = (timestamp) => {
    if (!timestamp) return "";

    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    // أقل من دقيقة
    if (diff < 60000) return "Just now";

    // أقل من ساعة
    if (diff < 3600000) {
      const minutes = Math.floor(diff / 60000);
      return `${minutes}m ago`;
    }

    // أقل من يوم
    if (diff < 86400000) {
      const hours = Math.floor(diff / 3600000);
      return `${hours}h ago`;
    }

    // أقل من أسبوع
    if (diff < 604800000) {
      const days = Math.floor(diff / 86400000);
      return `${days}d ago`;
    }

    // أكثر من أسبوع - عرض التاريخ
    return date.toLocaleDateString();
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-white/30 dark:bg-slate-800/30">
      {/* Search Bar */}
      <div className="p-4">
        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500"
            size={20}
          />
          <input
            type="text"
            placeholder="Search friends..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-800 focus:border-purple-500 dark:focus:border-purple-400 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-300 font-medium"
          />
        </div>
      </div>

      {/* Friends List */}
      <div className="flex-1 overflow-y-auto px-2">
        {status === "loading" && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="spinner w-10 h-10 rounded-full border-3 mb-4"></div>
            <p className="text-slate-700 dark:text-cyan-500 font-bold">
              Loading friends...
            </p>
          </div>
        )}

        {filteredFriends.length === 0 && status !== "loading" && (
          <div className="flex flex-col items-center justify-center py-12">
            <Users
              size={48}
              className="text-slate-300 dark:text-slate-600 mb-4"
            />
            <p className="text-slate-700 dark:text-cyan-500 font-bold">
              No friends found
            </p>
            <p className="text-slate-500 dark:text-slate-500 text-sm mt-1 font-medium">
              {search
                ? "Try a different search"
                : "Add friends to start chatting"}
            </p>
          </div>
        )}

        <div className="space-y-2">
          {filteredFriends.map((friend) => {
            const isSelected = currentFriend?._id === friend._id;
            const unreadCount = unreadCounts[friend._id] || 0;
            const isOnline = onlineUsers[friend._id]?.isOnline || false;
            const friendImage =
              friend.image ||
              `https://ui-avatars.com/api/?name=${friend.username}&background=667eea&color=fff&size=128`;

            return (
              <div
                key={friend._id}
                onClick={() => handleSelectFriend(friend)}
                className={`relative flex items-center gap-3 p-3 cursor-pointer rounded-xl transition-all duration-300 card-hover ${
                  isSelected
                    ? "bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/40 dark:to-pink-900/40 shadow-md scale-[0.98] border-2 border-purple-300 dark:border-purple-700"
                    : "bg-white/70 dark:bg-slate-800/70 hover:bg-white dark:hover:bg-slate-800 border-2 border-transparent"
                }`}
              >
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <img
                    src={friendImage}
                    className="w-14 h-14 rounded-full object-cover border-2 border-white dark:border-slate-600 shadow-md"
                    alt={friend.username}
                  />
                  {isOnline && (
                    <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full status-online"></div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4
                      className={`font-bold text-slate-900 dark:text-cyan-500 truncate text-base ${
                        isSelected ? "text-purple-700 dark:text-purple-300" : ""
                      }`}
                    >
                      @{friend.username}
                    </h4>

                    {/* ✅ عرض الوقت */}
                    {lastMessages[friend._id] && (
                      <span className="text-xs text-slate-500 dark:text-slate-400 ml-2">
                        {formatTime(lastMessages[friend._id].timestamp)}
                      </span>
                    )}
                  </div>

                  {/* ✅ عرض آخر رسالة */}
                  <div className="flex items-center justify-between">
                    <p
                      className={`text-xs truncate ${
                        unreadCount > 0
                          ? "text-slate-900 dark:text-slate-100 font-bold"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {formatLastMessage(friend._id)}
                    </p>

                    {/* ✅ Badge عدد الرسائل غير المقروءة */}
                    {unreadCount > 0 && (
                      <span className="notification-badge text-white text-xs font-bold px-2 py-0.5 rounded-full ml-2 flex-shrink-0">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </div>
                </div>

                {/* Selection Indicator */}
                {isSelected && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <div className="w-1.5 h-8 rounded-full bg-gradient-to-b from-purple-500 to-pink-500"></div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
