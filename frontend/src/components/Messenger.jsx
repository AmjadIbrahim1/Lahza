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
  clearUnreadCount,
  fetchUnreadCounts,
} from "../features/chatSlice";
import {
  addNotificationLocal,
  fetchNotifications,
} from "../features/notificationSlice";
import { addFriendLocal, fetchFriends } from "../features/friendshipSlice";
import { toast } from "react-toastify";
import FriendsList from "./FriendsList";
import ChatArea from "./ChatArea";
import AboutPanel from "./AboutPanel";
import AddFriendModal from "./AddFriendModal";
import NotificationsPanel from "./NotificationsPanel";
import { LogOut, MessageCircle, UserPlus, Bell } from "lucide-react";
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
  const { unreadCount } = useSelector((state) => state.notification);
  const unreadCounts = useSelector((state) => state.chat.unreadCounts);

  const userImage =
    image ||
    `https://ui-avatars.com/api/?name=${username}&background=667eea&color=fff&size=128`;

  const [currentFriend, setCurrentFriend] = useState(null);
  const [showAbout, setShowAbout] = useState(false);
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // ✅ حساب مجموع الرسائل غير المقروءة من كل المحادثات
  const totalUnreadMessages = Object.values(unreadCounts).reduce(
    (sum, count) => sum + count,
    0
  );

  // ==================== Socket Initialization ====================
  useEffect(() => {
    if (!currentUserId) return;

    const socket = initSocket(currentUserId);

    socket.on("receive-message", (message) => {
      dispatch(receiveMessage(message));

      // ✅ تحديث عدد الرسائل غير المقروءة فوراً
      if (currentFriend?._id !== message.sender._id) {
        toast.info(
          `💬 ${message.sender.username}: ${
            message.text?.substring(0, 30) || "Sent an image"
          }...`,
          {
            onClick: () => {
              setCurrentFriend({
                _id: message.sender._id,
                username: message.sender.username,
                email: message.sender.email,
                image: message.sender.image,
              });
              setShowAbout(true);
            },
          }
        );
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

    // استقبال الإشعارات
    socket.on("new-notification", (notification) => {
      dispatch(addNotificationLocal(notification));
      dispatch(fetchNotifications());

      const notificationText =
        notification.type === "friend_request"
          ? `${notification.sender.username} sent you a friend request`
          : notification.type === "friend_accepted"
          ? `${notification.sender.username} accepted your friend request`
          : "New notification";

      toast.info(`🔔 ${notificationText}`);
    });

    // استقبال قبول الصداقة
    socket.on("friendship-accepted", (friendship) => {
      dispatch(fetchFriends());
    });

    return () => {
      disconnectSocket();
    };
  }, [currentUserId, dispatch, currentFriend]);

  // جلب الإشعارات عند التحميل
  useEffect(() => {
    if (currentUserId) {
      dispatch(fetchNotifications());
      dispatch(fetchFriends());
      dispatch(fetchUnreadCounts());
    }
  }, [currentUserId, dispatch]);

  // ==================== Friend Selection ====================
  const handleSelectFriend = (friend) => {
    if (currentFriend?._id === friend._id) {
      setCurrentFriend(null);
      setShowAbout(false);
    } else {
      setCurrentFriend(friend);
      setShowAbout(true);

      // ✅ مسح عداد الرسائل غير المقروءة عند فتح المحادثة
      dispatch(clearUnreadCount(friend._id));
    }
  };

  const toggleAbout = () => setShowAbout(!showAbout);

  // ==================== Logout ====================
  const handleLogout = async () => {
    try {
      disconnectSocket();
      await dispatch(logoutUserThunk()).unwrap();
      dispatch(resetChat());
      toast.success("👋 See you soon!");
      navigate("/login");
    } catch (error) {
      toast.error("❌ Logout failed");
      console.error("Logout error:", error);
    }
  };

  // ==================== Render ====================
  return (
    <div className="w-full h-screen flex overflow-hidden relative bg-slate-50 dark:bg-slate-900">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-300 dark:bg-purple-600 rounded-full opacity-10 dark:opacity-5 blur-3xl animate-pulse"></div>
        <div
          className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-300 dark:bg-pink-600 rounded-full opacity-10 dark:opacity-5 blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        ></div>
      </div>

      {/* Left Sidebar */}
      <aside className="w-1/3 max-w-sm glass-effect border-r border-slate-200 dark:border-slate-700 flex flex-col relative z-10">
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={userImage}
                alt="User"
                className="w-12 h-12 rounded-full object-cover border-2 border-white dark:border-slate-600 shadow-lg hover-scale"
              />
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full status-online"></div>
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-cyan-500 block text-base">
                {username || "User"}
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                Active now
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* ✅ Notifications Button with total messages count */}
            <button
              onClick={() => setShowNotifications(true)}
              className="relative p-2.5 hover:bg-purple-50 dark:hover:bg-purple-900/30 rounded-xl transition-all duration-300 group"
              title="Notifications"
            >
              <Bell
                size={20}
                className="text-slate-700 dark:text-slate-400 group-hover:text-purple-500 dark:group-hover:text-purple-400 transition-colors"
              />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {/* Add Friend Button */}
            <button
              onClick={() => setShowAddFriend(true)}
              className="p-2.5 hover:bg-purple-50 dark:hover:bg-purple-900/30 rounded-xl transition-all duration-300 group"
              title="Add Friend"
            >
              <UserPlus
                size={20}
                className="text-slate-700 dark:text-slate-400 group-hover:text-purple-500 dark:group-hover:text-purple-400 transition-colors"
              />
            </button>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="p-2.5 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-xl transition-all duration-300 group"
              title="Logout"
            >
              <LogOut
                size={20}
                className="text-slate-700 dark:text-slate-400 group-hover:text-red-500 dark:group-hover:text-red-400 transition-colors"
              />
            </button>
          </div>
        </div>

        <FriendsList
          handleSelectFriend={handleSelectFriend}
          currentFriend={currentFriend}
        />
      </aside>

      {/* Chat + AboutPanel */}
      <div className="flex-1 flex flex-row transition-all duration-300 relative z-10">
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
          <div className="flex-1 flex flex-col items-center justify-center glass-effect relative overflow-hidden">
            <div className="text-center z-10 float-animation">
              <div
                className="inline-flex items-center justify-center w-24 h-24 rounded-full mb-6 relative"
                style={{
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  boxShadow: "0 20px 40px rgba(102, 126, 234, 0.3)",
                }}
              >
                <MessageCircle className="text-white" size={48} />
                <div
                  className="absolute inset-0 rounded-full animate-ping opacity-20"
                  style={{
                    background:
                      "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  }}
                ></div>
              </div>
              <h2 className="text-3xl font-bold gradient-text mb-3">
                Start a Conversation
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-lg font-medium mb-6">
                Select a friend to begin messaging
              </p>

              {/* ✅ عرض عدد الرسائل غير المقروءة */}
              {totalUnreadMessages > 0 && (
                <div className="mb-6 p-4 bg-purple-100 dark:bg-purple-900/30 rounded-2xl inline-block">
                  <p className="text-purple-700 dark:text-purple-300 font-bold">
                    You have {totalUnreadMessages} unread message
                    {totalUnreadMessages > 1 ? "s" : ""}
                  </p>
                </div>
              )}

              <button
                onClick={() => setShowAddFriend(true)}
                className="btn-gradient text-white font-bold py-3 px-6 rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-300 flex items-center gap-2 mx-auto"
              >
                <UserPlus size={20} />
                <span>Add Friends</span>
              </button>
            </div>

            {/* Decorative Circles */}
            <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-purple-200 dark:bg-purple-800 rounded-full opacity-20 dark:opacity-10 blur-2xl"></div>
            <div className="absolute bottom-1/4 right-1/4 w-32 h-32 bg-pink-200 dark:bg-pink-800 rounded-full opacity-20 dark:opacity-10 blur-2xl"></div>
          </div>
        )}
      </div>

      {/* Modals */}
      <AddFriendModal
        isOpen={showAddFriend}
        onClose={() => setShowAddFriend(false)}
      />
      <NotificationsPanel
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />
    </div>
  );
}
