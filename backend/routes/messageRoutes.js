// backend/routes/messageRoutes.js
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  sendMessage,
  getConversation,
  getSharedMedia,
  markAsRead,
  deleteMessage,
  getUnreadCounts,
} = require("../controllers/messageController");

// إرسال رسالة
router.post("/messages/send", authMiddleware, sendMessage);

// جلب المحادثة
router.get("/messages/:userId", authMiddleware, getConversation);

// ✅ جلب عدد الرسائل غير المقروءة
router.get("/messages/unread/counts", authMiddleware, getUnreadCounts);

// جلب الصور المشتركة
router.get("/messages/:userId/media", authMiddleware, getSharedMedia);

// تحديث حالة القراءة
router.put("/messages/read", authMiddleware, markAsRead);

// حذف رسالة
router.delete("/messages/:messageId", authMiddleware, deleteMessage);

module.exports = router;
