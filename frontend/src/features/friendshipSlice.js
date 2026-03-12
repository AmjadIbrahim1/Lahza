// frontend/src/features/friendshipSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  friends: [],
  pendingRequests: [],
  nonFriends: [],
  status: "idle",
  error: null,
};

// إرسال طلب صداقة
export const sendFriendRequest = createAsyncThunk(
  "friendship/sendRequest",
  async (recipientId, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        "/api/friends/request",
        { recipientId },
        { withCredentials: true }
      );
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// قبول طلب صداقة
export const acceptFriendRequest = createAsyncThunk(
  "friendship/acceptRequest",
  async (friendshipId, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        "/api/friends/accept",
        { friendshipId },
        { withCredentials: true }
      );
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// رفض طلب صداقة
export const rejectFriendRequest = createAsyncThunk(
  "friendship/rejectRequest",
  async (friendshipId, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        "/api/friends/reject",
        { friendshipId },
        { withCredentials: true }
      );
      return { friendshipId };
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// جلب الأصدقاء
export const fetchFriends = createAsyncThunk(
  "friendship/fetchFriends",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get("/api/friends", {
        withCredentials: true,
      });
      return response.data.friends;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// جلب طلبات الصداقة المعلقة
export const fetchPendingRequests = createAsyncThunk(
  "friendship/fetchPending",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get("/api/friends/pending", {
        withCredentials: true,
      });
      return response.data.requests;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// ✅ جلب المستخدمين الذين ليسوا أصدقاء (مع البحث)
export const fetchNonFriends = createAsyncThunk(
  "friendship/fetchNonFriends",
  async (searchQuery = "", { rejectWithValue }) => {
    try {
      const response = await axios.get("/api/friends/non-friends", {
        params: { search: searchQuery },
        withCredentials: true,
      });
      return response.data.users;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// حذف صديق
export const removeFriend = createAsyncThunk(
  "friendship/removeFriend",
  async (friendshipId, { rejectWithValue }) => {
    try {
      await axios.delete(`/api/friends/${friendshipId}`, {
        withCredentials: true,
      });
      return { friendshipId };
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

const friendshipSlice = createSlice({
  name: "friendship",
  initialState,
  reducers: {
    addFriendLocal: (state, action) => {
      state.friends.push(action.payload);
    },
    removeFriendLocal: (state, action) => {
      state.friends = state.friends.filter(
        (f) => f.friendshipId !== action.payload
      );
    },
    addPendingRequestLocal: (state, action) => {
      state.pendingRequests.push(action.payload);
    },
    removePendingRequestLocal: (state, action) => {
      state.pendingRequests = state.pendingRequests.filter(
        (r) => r._id !== action.payload
      );
    },
    resetFriendship: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // إرسال طلب صداقة
      .addCase(sendFriendRequest.pending, (state) => {
        state.status = "loading";
      })
      .addCase(sendFriendRequest.fulfilled, (state) => {
        state.status = "succeeded";
      })
      .addCase(sendFriendRequest.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message;
      })
      // قبول طلب
      .addCase(acceptFriendRequest.fulfilled, (state, action) => {
        const friendship = action.payload.friendship;
        state.pendingRequests = state.pendingRequests.filter(
          (r) => r._id !== friendship._id
        );
      })
      // رفض طلب
      .addCase(rejectFriendRequest.fulfilled, (state, action) => {
        state.pendingRequests = state.pendingRequests.filter(
          (r) => r._id !== action.payload.friendshipId
        );
      })
      // جلب الأصدقاء
      .addCase(fetchFriends.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchFriends.fulfilled, (state, action) => {
        state.friends = action.payload;
        state.status = "succeeded";
      })
      .addCase(fetchFriends.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message;
      })
      // جلب الطلبات المعلقة
      .addCase(fetchPendingRequests.fulfilled, (state, action) => {
        state.pendingRequests = action.payload;
      })
      // جلب غير الأصدقاء
      .addCase(fetchNonFriends.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchNonFriends.fulfilled, (state, action) => {
        state.nonFriends = action.payload;
        state.status = "succeeded";
      })
      .addCase(fetchNonFriends.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message;
      })
      // حذف صديق
      .addCase(removeFriend.fulfilled, (state, action) => {
        state.friends = state.friends.filter(
          (f) => f.friendshipId !== action.payload.friendshipId
        );
      });
  },
});

export const {
  addFriendLocal,
  removeFriendLocal,
  addPendingRequestLocal,
  removePendingRequestLocal,
  resetFriendship,
} = friendshipSlice.actions;

export default friendshipSlice.reducer;
