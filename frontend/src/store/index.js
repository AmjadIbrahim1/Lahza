// frontend/src/store/index.js
import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../features/userSlice";
import chatReducer from "../features/chatSlice";
import themeReducer from "../features/themeSlice";
import friendshipReducer from "../features/friendshipSlice";
import notificationReducer from "../features/notificationSlice";

export const store = configureStore({
  reducer: {
    user: userReducer,
    chat: chatReducer,
    theme: themeReducer,
    friendship: friendshipReducer,
    notification: notificationReducer,
  },
});
