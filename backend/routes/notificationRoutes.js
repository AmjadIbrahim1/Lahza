// backend/routes/notificationRoutes.js
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} = require("../controllers/notificationController");

// جلب الإشعارات
router.get("/notifications", authMiddleware, getNotifications);

// تحديث إشعار إلى مقروء
router.put("/notifications/read", authMiddleware, markAsRead);

// تحديث جميع الإشعارات إلى مقروءة
router.put("/notifications/read-all", authMiddleware, markAllAsRead);

// حذف إشعار
router.delete("/notifications/:notificationId", authMiddleware, deleteNotification);

module.exports = router;