const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  createOrGetChat,
  sendMessage,
  getUserChats,
  getChatMessages,
} = require("../controllers/chatController");

// إنشاء شات جديد أو جلب الموجود
router.post("/chat", authMiddleware, createOrGetChat);

// إرسال رسالة
router.post("/chat/message", authMiddleware, sendMessage);

// جلب كل الشاتات الخاصة باليوزر
router.get("/chats", authMiddleware, getUserChats);

// جلب رسائل شات محدد
router.get("/chat/:chatId/messages", authMiddleware, getChatMessages);

module.exports = router;
