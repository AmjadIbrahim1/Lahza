// frontend/src/features/userSlice.js

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  username: "",
  email: "",
  image: null,
  status: "idle",
  error: null,
  allUsers: [], // هنا هنخزن كل المستخدمين
};

// =============== Register ===============
export const registerUserThunk = createAsyncThunk(
  "user/registerUser",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axios.post("/api/register", userData, {
        headers: { "Content-Type": "application/json" },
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

// =============== Fetch All Users ===============
export const fetchUsersThunk = createAsyncThunk(
  "user/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get("/api/users", {
        withCredentials: true,
      });
      return response.data.users; // هنرجع array of users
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
      state.username = "";
      state.email = "";
      state.image = null;
      state.status = "idle";
      state.error = null;
      state.allUsers = [];
    },
  },

  extraReducers: (builder) => {
    // =============== Register ===============
    builder
      .addCase(registerUserThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(registerUserThunk.fulfilled, (state, action) => {
        const user = action.payload.user;
        state.username = user.username;
        state.email = user.email;
        state.image = user.image;
        state.status = "succeeded";
      })
      .addCase(registerUserThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message || "Something went wrong";
      });

    // =============== Login ===============
    builder
      .addCase(loginUserThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loginUserThunk.fulfilled, (state, action) => {
        const user = action.payload.user;
        state.username = user.username;
        state.email = user.email;
        state.image = user.image;
        state.status = "succeeded";
      })
      .addCase(loginUserThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message || "Something went wrong";
      });

    // =============== Fetch All Users ===============
    builder
      .addCase(fetchUsersThunk.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchUsersThunk.fulfilled, (state, action) => {
        state.allUsers = action.payload; // خزّن كل المستخدمين
        state.status = "succeeded";
      })
      .addCase(fetchUsersThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message;
      });
  },
});

export const { logout } = userSlice.actions;
export default userSlice.reducer;
