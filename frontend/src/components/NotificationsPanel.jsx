// frontend/src/components/NotificationsPanel.jsx
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../features/notificationSlice";
import {
  acceptFriendRequest,
  rejectFriendRequest,
  fetchFriends,
} from "../features/friendshipSlice";
import {
  X,
  Bell,
  Check,
  XCircle,
  CheckCheck,
  UserPlus,
  UserCheck,
  UserX,
} from "lucide-react";
import { toast } from "react-toastify";
import { getSocket } from "../utils/socket";

export default function NotificationsPanel({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const socket = getSocket();
  const { notifications, unreadCount, status } = useSelector(
    (state) => state.notification
  );
  const currentUserId = useSelector((state) => state.user._id);

  useEffect(() => {
    if (isOpen) {
      dispatch(fetchNotifications());
    }
  }, [isOpen, dispatch]);

  const handleAccept = async (friendshipId, requesterId) => {
    try {
      const result = await dispatch(acceptFriendRequest(friendshipId)).unwrap();

      if (socket && result.notification) {
        socket.emit("friend-request-accepted", {
          requesterId,
          notification: result.notification,
          friendship: result.friendship,
        });
      }

      toast.success("✅ Friend request accepted!");
      dispatch(fetchNotifications());
      dispatch(fetchFriends());
    } catch (err) {
      toast.error(err.message || "❌ Failed to accept request");
    }
  };

  const handleReject = async (friendshipId) => {
    try {
      await dispatch(rejectFriendRequest(friendshipId)).unwrap();
      toast.success("✅ Friend request rejected");
      dispatch(fetchNotifications());
    } catch (err) {
      toast.error(err.message || "❌ Failed to reject request");
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await dispatch(markNotificationAsRead(notificationId));
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await dispatch(markAllNotificationsAsRead()).unwrap();
      toast.success("✅ All notifications marked as read");
    } catch (err) {
      toast.error("❌ Failed to mark all as read");
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "friend_request":
        return <UserPlus size={20} className="text-blue-500" />;
      case "friend_accepted":
        return <UserCheck size={20} className="text-green-500" />;
      case "friend_rejected":
        return <UserX size={20} className="text-red-500" />;
      default:
        return <Bell size={20} className="text-purple-500" />;
    }
  };

  const getNotificationText = (notification) => {
    switch (notification.type) {
      case "friend_request":
        return `@${notification.sender.username} sent you a friend request`;
      case "friend_accepted":
        return `@${notification.sender.username} accepted your friend request`;
      case "friend_rejected":
        return `@${notification.sender.username} declined your friend request`;
      default:
        return "New notification";
    }
  };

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
                className="p-2.5 rounded-xl relative"
                style={{
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                }}
              >
                <Bell className="text-white" size={24} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-cyan-500">
                  Notifications
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {unreadCount > 0
                    ? `${unreadCount} unread notification${
                        unreadCount > 1 ? "s" : ""
                      }`
                    : "All caught up!"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="p-2.5 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-xl transition-all duration-300 group"
                  title="Mark all as read"
                >
                  <CheckCheck
                    size={20}
                    className="text-slate-700 dark:text-slate-400 group-hover:text-green-500 dark:group-hover:text-green-400 transition-colors"
                  />
                </button>
              )}
              <button
                onClick={onClose}
                className="p-2.5 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-xl transition-all duration-300 group"
                title="Close"
              >
                <X
                  size={24}
                  className="text-slate-700 dark:text-slate-400 group-hover:text-red-500 dark:group-hover:text-red-400 transition-colors"
                />
              </button>
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-6">
          {status === "loading" && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="spinner w-10 h-10 rounded-full border-3 mb-4"></div>
              <p className="text-slate-700 dark:text-cyan-500 font-bold">
                Loading notifications...
              </p>
            </div>
          )}

          {notifications.length === 0 && status !== "loading" && (
            <div className="flex flex-col items-center justify-center py-12">
              <Bell
                size={48}
                className="text-slate-300 dark:text-slate-600 mb-4"
              />
              <p className="text-slate-700 dark:text-cyan-500 font-bold">
                No notifications
              </p>
              <p className="text-slate-500 dark:text-slate-500 text-sm mt-1">
                You're all caught up!
              </p>
            </div>
          )}

          <div className="space-y-3">
            {notifications.map((notification) => {
              const senderImage =
                notification.sender.image ||
                `https://ui-avatars.com/api/?name=${notification.sender.username}&background=667eea&color=fff&size=128`;

              return (
                <div
                  key={notification._id}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                    notification.isRead
                      ? "bg-white/50 dark:bg-slate-800/50 border-transparent"
                      : "bg-white dark:bg-slate-800 border-purple-300 dark:border-purple-700"
                  }`}
                  onClick={() => {
                    if (!notification.isRead) {
                      handleMarkAsRead(notification._id);
                    }
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div className="relative flex-shrink-0">
                      <img
                        src={senderImage}
                        className="w-12 h-12 rounded-full object-cover border-2 border-white dark:border-slate-600 shadow-md"
                        alt={notification.sender.username}
                      />
                      <div className="absolute -bottom-1 -right-1 bg-white dark:bg-slate-800 rounded-full p-1">
                        {getNotificationIcon(notification.type)}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-slate-900 dark:text-cyan-500 font-semibold mb-1">
                        {getNotificationText(notification)}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {new Date(notification.createdAt).toLocaleString()}
                      </p>

                      {/* Actions for friend requests */}
                      {notification.type === "friend_request" &&
                        notification.friendshipId?.status === "pending" && (
                          <div className="flex gap-2 mt-3">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAccept(
                                  notification.friendshipId._id,
                                  notification.sender._id
                                );
                              }}
                              className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold py-2 px-4 rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2"
                            >
                              <Check size={16} />
                              <span>Accept</span>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleReject(notification.friendshipId._id);
                              }}
                              className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white font-bold py-2 px-4 rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2"
                            >
                              <XCircle size={16} />
                              <span>Decline</span>
                            </button>
                          </div>
                        )}
                    </div>

                    {!notification.isRead && (
                      <div className="w-2 h-2 bg-purple-500 rounded-full flex-shrink-0 mt-2"></div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
