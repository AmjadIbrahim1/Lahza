// backend/controllers/friendshipController.js
const Friendship = require("../models/Friendship");
const Notification = require("../models/Notification");
const User = require("../models/User");

// إرسال طلب صداقة
const sendFriendRequest = async (req, res) => {
  try {
    const { recipientId } = req.body;
    const requesterId = req.user._id;

    if (requesterId.toString() === recipientId) {
      return res.status(400).json({ message: "Cannot add yourself as friend" });
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ message: "User not found" });
    }

    // التحقق من وجود طلب سابق
    const existingFriendship = await Friendship.findOne({
      $or: [
        { requester: requesterId, recipient: recipientId },
        { requester: recipientId, recipient: requesterId },
      ],
    });

    if (existingFriendship) {
      if (existingFriendship.status === "accepted") {
        return res.status(400).json({ message: "Already friends" });
      }
      if (existingFriendship.status === "pending") {
        return res.status(400).json({ message: "Friend request already sent" });
      }
    }

    // إنشاء طلب صداقة جديد
    const friendship = new Friendship({
      requester: requesterId,
      recipient: recipientId,
      status: "pending",
    });

    await friendship.save();

    // إنشاء إشعار
    const notification = new Notification({
      recipient: recipientId,
      sender: requesterId,
      type: "friend_request",
      friendshipId: friendship._id,
    });

    await notification.save();

    await friendship.populate("requester", "username email image");
    await friendship.populate("recipient", "username email image");
    await notification.populate("sender", "username email image");

    res.status(201).json({
      message: "Friend request sent",
      friendship,
      notification,
    });
  } catch (err) {
    console.error("Send friend request error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// قبول طلب صداقة
const acceptFriendRequest = async (req, res) => {
  try {
    const { friendshipId } = req.body;
    const userId = req.user._id;

    const friendship = await Friendship.findById(friendshipId);

    if (!friendship) {
      return res.status(404).json({ message: "Friend request not found" });
    }

    if (friendship.recipient.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (friendship.status !== "pending") {
      return res.status(400).json({ message: "Request already processed" });
    }

    friendship.status = "accepted";
    await friendship.save();

    // تحديث الإشعار القديم
    await Notification.updateOne(
      { friendshipId: friendship._id, type: "friend_request" },
      { isRead: true, readAt: new Date() }
    );

    // إنشاء إشعار للمرسل
    const notification = new Notification({
      recipient: friendship.requester,
      sender: userId,
      type: "friend_accepted",
      friendshipId: friendship._id,
    });

    await notification.save();

    await friendship.populate("requester", "username email image");
    await friendship.populate("recipient", "username email image");
    await notification.populate("sender", "username email image");

    res.status(200).json({
      message: "Friend request accepted",
      friendship,
      notification,
    });
  } catch (err) {
    console.error("Accept friend request error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// رفض طلب صداقة
const rejectFriendRequest = async (req, res) => {
  try {
    const { friendshipId } = req.body;
    const userId = req.user._id;

    const friendship = await Friendship.findById(friendshipId);

    if (!friendship) {
      return res.status(404).json({ message: "Friend request not found" });
    }

    if (friendship.recipient.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (friendship.status !== "pending") {
      return res.status(400).json({ message: "Request already processed" });
    }

    friendship.status = "rejected";
    await friendship.save();

    // تحديث الإشعار
    await Notification.updateOne(
      { friendshipId: friendship._id, type: "friend_request" },
      { isRead: true, readAt: new Date() }
    );

    // إنشاء إشعار للمرسل
    const notification = new Notification({
      recipient: friendship.requester,
      sender: userId,
      type: "friend_rejected",
      friendshipId: friendship._id,
    });

    await notification.save();

    res.status(200).json({ message: "Friend request rejected" });
  } catch (err) {
    console.error("Reject friend request error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// جلب قائمة الأصدقاء
const getFriends = async (req, res) => {
  try {
    const userId = req.user._id;

    const friendships = await Friendship.find({
      $or: [{ requester: userId }, { recipient: userId }],
      status: "accepted",
    })
      .populate("requester", "username email image isOnline lastSeen")
      .populate("recipient", "username email image isOnline lastSeen")
      .sort({ updatedAt: -1 });

    // تحويل البيانات لتكون أسهل في الاستخدام
    const friends = friendships.map((friendship) => {
      const friend =
        friendship.requester._id.toString() === userId.toString()
          ? friendship.recipient
          : friendship.requester;

      return {
        _id: friend._id,
        username: friend.username,
        email: friend.email,
        image: friend.image,
        isOnline: friend.isOnline,
        lastSeen: friend.lastSeen,
        friendshipId: friendship._id,
      };
    });

    res.status(200).json({ friends });
  } catch (err) {
    console.error("Get friends error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// جلب طلبات الصداقة المعلقة
const getPendingRequests = async (req, res) => {
  try {
    const userId = req.user._id;

    const friendships = await Friendship.find({
      recipient: userId,
      status: "pending",
    })
      .populate("requester", "username email image")
      .sort({ createdAt: -1 });

    res.status(200).json({ requests: friendships });
  } catch (err) {
    console.error("Get pending requests error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// جلب المستخدمين الذين ليسوا أصدقاء
const getNonFriends = async (req, res) => {
  try {
    const userId = req.user._id;

    // جلب كل الصداقات
    const friendships = await Friendship.find({
      $or: [{ requester: userId }, { recipient: userId }],
      status: { $in: ["accepted", "pending"] },
    });

    // استخراج معرفات الأصدقاء
    const friendIds = friendships.map((friendship) =>
      friendship.requester.toString() === userId.toString()
        ? friendship.recipient.toString()
        : friendship.requester.toString()
    );

    // جلب المستخدمين الذين ليسوا أصدقاء
    const nonFriends = await User.find({
      _id: { $nin: [...friendIds, userId] },
    }).select("_id username email image");

    res.status(200).json({ users: nonFriends });
  } catch (err) {
    console.error("Get non-friends error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// حذف صديق
const removeFriend = async (req, res) => {
  try {
    const { friendshipId } = req.params;
    const userId = req.user._id;

    const friendship = await Friendship.findById(friendshipId);

    if (!friendship) {
      return res.status(404).json({ message: "Friendship not found" });
    }

    const isParticipant =
      friendship.requester.toString() === userId.toString() ||
      friendship.recipient.toString() === userId.toString();

    if (!isParticipant) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await friendship.deleteOne();

    res.status(200).json({ message: "Friend removed successfully" });
  } catch (err) {
    console.error("Remove friend error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = {
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  getFriends,
  getPendingRequests,
  getNonFriends,
  removeFriend,
};