// frontend/src/features/chatSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  conversations: {}, // { friendId: [messages] }
  onlineUsers: {}, // { userId: { isOnline, lastSeen } }
  typingUsers: {}, // { userId: boolean }
  unreadCounts: {}, // { friendId: count }
  lastMessages: {}, // { friendId: { text, timestamp, senderId } }
  status: "idle",
  error: null,
};

// جلب المحادثة من السيرفر
export const fetchConversation = createAsyncThunk(
  "chat/fetchConversation",
  async (friendId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/messages/${friendId}`, {
        withCredentials: true,
      });
      return { friendId, messages: response.data.messages };
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// ✅ جلب عدد الرسائل غير المقروءة
export const fetchUnreadCounts = createAsyncThunk(
  "chat/fetchUnreadCounts",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get("/api/messages/unread/counts", {
        withCredentials: true,
      });
      return response.data.unreadCounts;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// إرسال رسالة عبر API
export const sendMessageAPI = createAsyncThunk(
  "chat/sendMessage",
  async ({ receiverId, text, image }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        "/api/messages/send",
        { receiverId, text, image },
        { withCredentials: true }
      );
      return response.data.message;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// تحديث حالة القراءة
export const markMessagesAsRead = createAsyncThunk(
  "chat/markAsRead",
  async ({ messageIds }, { rejectWithValue }) => {
    try {
      await axios.put(
        "/api/messages/read",
        { messageIds },
        { withCredentials: true }
      );
      return { messageIds };
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    // إضافة رسالة محلية (من Socket)
    addMessageLocal: (state, action) => {
      const { friendId, message } = action.payload;
      if (!state.conversations[friendId]) {
        state.conversations[friendId] = [];
      }
      state.conversations[friendId].push(message);

      // ✅ تحديث آخر رسالة
      state.lastMessages[friendId] = {
        text: message.text || "Image",
        timestamp: message.createdAt,
        senderId: message.sender._id,
      };
    },

    // استقبال رسالة من Socket
    receiveMessage: (state, action) => {
      const message = action.payload;
      const friendId = message.sender._id;

      if (!state.conversations[friendId]) {
        state.conversations[friendId] = [];
      }
      state.conversations[friendId].push(message);

      // ✅ زيادة عدد الرسائل غير المقروءة
      state.unreadCounts[friendId] = (state.unreadCounts[friendId] || 0) + 1;

      // ✅ تحديث آخر رسالة
      state.lastMessages[friendId] = {
        text: message.text || "Image",
        timestamp: message.createdAt,
        senderId: message.sender._id,
      };
    },

    // تحديث حالة المستخدم (Online/Offline)
    updateUserStatus: (state, action) => {
      const { userId, isOnline, lastSeen } = action.payload;
      state.onlineUsers[userId] = { isOnline, lastSeen };
    },

    // Typing indicator
    setTyping: (state, action) => {
      const { userId, isTyping } = action.payload;
      state.typingUsers[userId] = isTyping;
    },

    // تحديث حالة القراءة (Read Receipt)
    markMessageAsRead: (state, action) => {
      const { messageId, readAt } = action.payload;

      // ابحث في كل المحادثات
      Object.keys(state.conversations).forEach((friendId) => {
        const messages = state.conversations[friendId];
        const message = messages.find((m) => m._id === messageId);
        if (message) {
          message.isRead = true;
          message.readAt = readAt;
        }
      });
    },

    // ✅ مسح عداد الرسائل غير المقروءة
    clearUnreadCount: (state, action) => {
      const friendId = action.payload;
      state.unreadCounts[friendId] = 0;
    },

    // تنظيف الـ state عند Logout
    resetChat: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // جلب المحادثة
      .addCase(fetchConversation.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchConversation.fulfilled, (state, action) => {
        const { friendId, messages } = action.payload;
        state.conversations[friendId] = messages;
        state.status = "succeeded";

        // ✅ تحديث آخر رسالة من المحادثة
        if (messages.length > 0) {
          const lastMsg = messages[messages.length - 1];
          state.lastMessages[friendId] = {
            text: lastMsg.text || "Image",
            timestamp: lastMsg.createdAt,
            senderId: lastMsg.sender._id,
          };
        }
      })
      .addCase(fetchConversation.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message;
      })
      // ✅ جلب عدد الرسائل غير المقروءة
      .addCase(fetchUnreadCounts.fulfilled, (state, action) => {
        state.unreadCounts = action.payload;
      })
      // إرسال رسالة
      .addCase(sendMessageAPI.fulfilled, (state, action) => {
        // الرسالة هتيجي من Socket event
      });
  },
});

export const {
  addMessageLocal,
  receiveMessage,
  updateUserStatus,
  setTyping,
  markMessageAsRead,
  clearUnreadCount,
  resetChat,
} = chatSlice.actions;

export default chatSlice.reducer;
