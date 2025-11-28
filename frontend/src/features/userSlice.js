import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  username: "",
  email: "",
  image: null,
  status: "idle",
  error: null,
};

// Thunk للتسجيل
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

// Thunk لتسجيل الدخول
export const loginUserThunk = createAsyncThunk(
  "user/loginUser",
  async (loginData, { rejectWithValue }) => {
    try {
      const response = await axios.post("/api/login", loginData, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true, // مهم جدًا للـ HttpOnly cookie
      });
      return response.data;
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
    },
  },
  extraReducers: (builder) => {
    // تسجيل المستخدم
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

    // تسجيل الدخول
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
  },
});

export const { logout } = userSlice.actions;
export default userSlice.reducer;
