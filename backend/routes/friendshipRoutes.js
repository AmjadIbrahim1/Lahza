// backend/routes/friendshipRoutes.js
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  getFriends,
  getPendingRequests,
  getNonFriends,
  removeFriend,
} = require("../controllers/friendshipController");

// إرسال طلب صداقة
router.post("/friends/request", authMiddleware, sendFriendRequest);

// قبول طلب صداقة
router.post("/friends/accept", authMiddleware, acceptFriendRequest);

// رفض طلب صداقة
router.post("/friends/reject", authMiddleware, rejectFriendRequest);

// جلب قائمة الأصدقاء
router.get("/friends", authMiddleware, getFriends);

// جلب طلبات الصداقة المعلقة
router.get("/friends/pending", authMiddleware, getPendingRequests);

// جلب المستخدمين الذين ليسوا أصدقاء
router.get("/friends/non-friends", authMiddleware, getNonFriends);

// حذف صديق
router.delete("/friends/:friendshipId", authMiddleware, removeFriend);

module.exports = router;