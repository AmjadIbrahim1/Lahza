// frontend/src/components/AddFriendModal.jsx
import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchNonFriends,
  sendFriendRequest,
} from "../features/friendshipSlice";
import { X, UserPlus, Search, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { getSocket } from "../utils/socket";

export default function AddFriendModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const socket = getSocket();
  const { nonFriends, status } = useSelector((state) => state.friendship);
  const [search, setSearch] = useState("");
  const [sending, setSending] = useState(null);

  useEffect(() => {
    if (isOpen) {
      dispatch(fetchNonFriends());
    }
  }, [isOpen, dispatch]);

  const handleSendRequest = async (recipientId) => {
    try {
      setSending(recipientId);
      const result = await dispatch(sendFriendRequest(recipientId)).unwrap();

      // إرسال إشعار عبر Socket
      if (socket && result.notification) {
        socket.emit("friend-request-sent", {
          recipientId,
          notification: result.notification,
        });
      }

      toast.success("✅ Friend request sent!");
      dispatch(fetchNonFriends());
    } catch (err) {
      toast.error(err.message || "❌ Failed to send request");
    } finally {
      setSending(null);
    }
  };

  const filteredUsers = nonFriends.filter((user) =>
    user.username.toLowerCase().includes(search.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-effect rounded-3xl w-full max-w-2xl max-h-[80vh] flex flex-col relative overflow-hidden">
        {/* Header */}
        <div
          className="p-6 border-b border-white/20 dark:border-slate-700"
          style={{
            background:
              "linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="p-2.5 rounded-xl"
                style={{
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                }}
              >
                <UserPlus className="text-white" size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-cyan-500">
                  Add Friends
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Send friend requests to connect
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-xl transition-all duration-300"
            >
              <X size={24} className="text-slate-700 dark:text-slate-300" />
            </button>
          </div>

          {/* Search */}
          <div className="mt-4 relative">
            <Search
              className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500"
              size={20}
            />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-800 focus:border-purple-500 dark:focus:border-purple-400 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-300 font-medium"
            />
          </div>
        </div>

        {/* Users List */}
        <div className="flex-1 overflow-y-auto p-6">
          {status === "loading" && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="spinner w-10 h-10 rounded-full border-3 mb-4"></div>
              <p className="text-slate-700 dark:text-cyan-500 font-bold">
                Loading users...
              </p>
            </div>
          )}

          {filteredUsers.length === 0 && status !== "loading" && (
            <div className="flex flex-col items-center justify-center py-12">
              <UserPlus
                size={48}
                className="text-slate-300 dark:text-slate-600 mb-4"
              />
              <p className="text-slate-700 dark:text-cyan-500 font-bold">
                No users found
              </p>
              <p className="text-slate-500 dark:text-slate-500 text-sm mt-1">
                Try a different search
              </p>
            </div>
          )}

          <div className="space-y-3">
            {filteredUsers.map((user) => {
              const userImage =
                user.image ||
                `https://ui-avatars.com/api/?name=${user.username}&background=667eea&color=fff&size=128`;

              return (
                <div
                  key={user._id}
                  className="flex items-center justify-between p-4 bg-white/70 dark:bg-slate-800/70 hover:bg-white dark:hover:bg-slate-800 rounded-xl border-2 border-transparent hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-300"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={userImage}
                      className="w-12 h-12 rounded-full object-cover border-2 border-white dark:border-slate-600 shadow-md"
                      alt={user.username}
                    />
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-cyan-500">
                        {user.username}
                      </h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSendRequest(user._id)}
                    disabled={sending === user._id}
                    className="btn-gradient text-white font-bold py-2 px-4 rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-300 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {sending === user._id ? (
                      <>
                        <Loader2 className="animate-spin" size={16} />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <UserPlus size={16} />
                        <span>Add</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}