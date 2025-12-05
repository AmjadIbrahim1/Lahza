// backend/controllers/messageController.js
const Message = require("../models/Message");
const User = require("../models/User");

// إرسال رسالة
const sendMessage = async (req, res) => {
  try {
    const { receiverId, text, image } = req.body;
    const senderId = req.user._id;

    if (!receiverId) {
      return res.status(400).json({ message: "Receiver ID is required" });
    }

    if (!text && !image) {
      return res
        .status(400)
        .json({ message: "Message must contain text or image" });
    }

    const message = new Message({
      sender: senderId,
      receiver: receiverId,
      text: text || "",
      image: image || "",
    });

    await message.save();

    // Populate sender info
    await message.populate("sender", "username email image");
    await message.populate("receiver", "username email image");

    res.status(201).json({ message, success: true });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// جلب المحادثة بين شخصين
const getConversation = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user._id;

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: userId },
        { sender: userId, receiver: currentUserId },
      ],
    })
      .populate("sender", "username email image")
      .populate("receiver", "username email image")
      .sort({ createdAt: 1 });

    res.status(200).json({ messages });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// تحديث حالة القراءة
const markAsRead = async (req, res) => {
  try {
    const { messageIds } = req.body;

    await Message.updateMany(
      { _id: { $in: messageIds }, receiver: req.user._id },
      { isRead: true, readAt: new Date() }
    );

    res.status(200).json({ message: "Messages marked as read" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// حذف رسالة
const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    if (message.sender.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this message" });
    }

    await message.deleteOne();
    res.status(200).json({ message: "Message deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = {
  sendMessage,
  getConversation,
  markAsRead,
  deleteMessage,
};