const Chat = require("../models/Chat");

// إنشاء شات جديد أو جلب الموجود
const createOrGetChat = async (req, res) => {
  const { friendId } = req.body;
  const userId = req.user._id;

  try {
    let chat = await Chat.findOne({
      participants: { $all: [userId, friendId], $size: 2 },
    }).populate("participants", "username email image");

    if (!chat) {
      chat = await Chat.create({
        participants: [userId, friendId],
        messages: [],
      });
      chat = await chat.populate("participants", "username email image");
    }

    res.status(200).json(chat);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// إرسال رسالة جديدة
const sendMessage = async (req, res) => {
  const { chatId, content } = req.body;
  const userId = req.user._id;

  try {
    const chat = await Chat.findById(chatId);
    if (!chat) return res.status(404).json({ message: "Chat not found" });

    const message = { sender: userId, content };
    chat.messages.push(message);
    await chat.save();

    res.status(200).json(message);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// جلب كل الشاتات الخاصة باليوزر
const getUserChats = async (req, res) => {
  const userId = req.user._id;
  try {
    const chats = await Chat.find({ participants: userId })
      .populate("participants", "username email image")
      .sort({ updatedAt: -1 });
    res.status(200).json(chats);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// جلب رسائل شات محدد
const getChatMessages = async (req, res) => {
  const { chatId } = req.params;
  try {
    const chat = await Chat.findById(chatId).populate(
      "messages.sender",
      "username email image"
    );
    if (!chat) return res.status(404).json({ message: "Chat not found" });

    res.status(200).json(chat.messages);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = {
  createOrGetChat,
  sendMessage,
  getUserChats,
  getChatMessages,
};
