import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  username: "",
  email: "",
  password: "",
  image: null,
  status: "idle",
  error: null,
};

// Thunk للتسجيل باستخدام Axios
export const registerUserThunk = createAsyncThunk(
  "user/registerUser",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axios.post("/api/register", userData, {
        headers: { "Content-Type": "application/json" },
      });
      return response.data;
    } catch (err) {
      // نرسل object كامل، مع التأكد من fallback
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
      state.password = "";
      state.image = null;
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUserThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(registerUserThunk.fulfilled, (state, action) => {
        state.username = action.payload.username;
        state.email = action.payload.email;
        state.password = "";
        state.image = action.payload.image;
        state.status = "succeeded";
      })
      .addCase(registerUserThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload; // object { message, errors }
      });
  },
});

export const { logout } = userSlice.actions;
export default userSlice.reducer;
