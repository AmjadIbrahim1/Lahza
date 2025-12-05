import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  conversations: {}, // { friendId: [messages] }
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    addMessage: (state, action) => {
      const { friendId, message } = action.payload;
      if (!state.conversations[friendId]) {
        state.conversations[friendId] = [];
      }
      state.conversations[friendId].push(message);
    },
    clearConversation: (state, action) => {
      const friendId = action.payload;
      state.conversations[friendId] = [];
    },
  },
});

export const { addMessage, clearConversation } = chatSlice.actions;
export default chatSlice.reducer;