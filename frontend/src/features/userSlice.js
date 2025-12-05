// frontend/src/features/userSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  _id: null,
  username: "",
  email: "",
  image: null,
  status: "idle",
  error: null,
  allUsers: [],
};

// =============== Register ===============
export const registerUserThunk = createAsyncThunk(
  "user/registerUser",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axios.post("/api/register", userData, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// =============== Login ===============
export const loginUserThunk = createAsyncThunk(
  "user/loginUser",
  async (loginData, { rejectWithValue }) => {
    try {
      const response = await axios.post("/api/login", loginData, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// =============== Logout ===============
export const logoutUserThunk = createAsyncThunk(
  "user/logoutUser",
  async (_, { rejectWithValue }) => {
    try {
      await axios.post("/api/logout", {}, { withCredentials: true });
      return true;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// =============== Fetch All Users ===============
export const fetchUsersThunk = createAsyncThunk(
  "user/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get("/api/users", { withCredentials: true });
      return response.data.users;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// =============== Fetch Current User =================
export const fetchCurrentUserThunk = createAsyncThunk(
  "user/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get("/api/me", { withCredentials: true });
      return response.data.user;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    logout: (state) => {
      state._id = null;
      state.username = "";
      state.email = "";
      state.image = null;
      state.status = "idle";
      state.error = null;
      state.allUsers = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(registerUserThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(registerUserThunk.fulfilled, (state, action) => {
        const user = action.payload.user;
        state._id = user._id;
        state.username = user.username;
        state.email = user.email;
        state.image = user.image;
        state.status = "succeeded";
      })
      .addCase(registerUserThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message || "Something went wrong";
      })
      // Login
      .addCase(loginUserThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loginUserThunk.fulfilled, (state, action) => {
        const user = action.payload.user;
        state._id = user._id;
        state.username = user.username;
        state.email = user.email;
        state.image = user.image;
        state.status = "succeeded";
      })
      .addCase(loginUserThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message || "Something went wrong";
      })
      // Logout
      .addCase(logoutUserThunk.fulfilled, (state) => {
        state._id = null;
        state.username = "";
        state.email = "";
        state.image = null;
        state.status = "idle";
        state.error = null;
        state.allUsers = [];
      })
      // Fetch all users
      .addCase(fetchUsersThunk.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchUsersThunk.fulfilled, (state, action) => {
        state.allUsers = action.payload;
        state.status = "succeeded";
      })
      .addCase(fetchUsersThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message;
      })
      // Fetch current user
      .addCase(fetchCurrentUserThunk.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchCurrentUserThunk.fulfilled, (state, action) => {
        const user = action.payload;
        state._id = user._id;
        state.username = user.username;
        state.email = user.email;
        state.image = user.image;
        state.status = "succeeded";
      })
      .addCase(fetchCurrentUserThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message;
      });
  },
});

export const { logout } = userSlice.actions;
export default userSlice.reducer;
