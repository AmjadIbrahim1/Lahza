// backend/socket/socketHandler.js
const Message = require("../models/Message");
const User = require("../models/User");

// تخزين المستخدمين المتصلين
const onlineUsers = new Map(); // userId -> socketId

const socketHandler = (io) => {
  io.on("connection", (socket) => {
    console.log(`✅ User connected: ${socket.id}`);

    // 1️⃣ المستخدم يسجل دخوله
    socket.on("user-online", async (userId) => {
      try {
        if (!userId) {
          console.error("❌ user-online: userId is undefined");
          return;
        }

        onlineUsers.set(userId, socket.id);
        socket.userId = userId;

        // تحديث حالة المستخدم في DB
        await User.findByIdAndUpdate(userId, {
          isOnline: true,
          socketId: socket.id,
          lastSeen: new Date(),
        });

        // إشعار كل المستخدمين
        io.emit("user-status-change", {
          userId,
          isOnline: true,
          lastSeen: new Date(),
        });

        console.log(`👤 User ${userId} is now online`);
      } catch (err) {
        console.error("❌ Error in user-online:", err.message);
      }
    });

    // 2️⃣ إرسال رسالة
    socket.on("send-message", async (data) => {
      try {
        const { senderId, receiverId, text, image } = data;

        if (!senderId || !receiverId) {
          console.error("❌ send-message: missing senderId or receiverId");
          return;
        }

        // حفظ الرسالة في DB
        const message = new Message({
          sender: senderId,
          receiver: receiverId,
          text: text || "",
          image: image || "",
        });

        await message.save();
        await message.populate("sender", "username email image");
        await message.populate("receiver", "username email image");

        // إرسال للمستقبل
        const receiverSocketId = onlineUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit("receive-message", message);
        }

        // إرسال للمرسل (تأكيد)
        socket.emit("message-sent", message);

        console.log(`📨 Message sent from ${senderId} to ${receiverId}`);
      } catch (err) {
        console.error("❌ Error in send-message:", err.message);
        socket.emit("message-error", { error: err.message });
      }
    });

    // 3️⃣ المستخدم بيكتب (typing indicator)
    socket.on("typing-start", ({ senderId, receiverId }) => {
      try {
        const receiverSocketId = onlineUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit("user-typing", { userId: senderId });
        }
      } catch (err) {
        console.error("❌ Error in typing-start:", err.message);
      }
    });

    socket.on("typing-stop", ({ senderId, receiverId }) => {
      try {
        const receiverSocketId = onlineUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit("user-stopped-typing", {
            userId: senderId,
          });
        }
      } catch (err) {
        console.error("❌ Error in typing-stop:", err.message);
      }
    });

    // 4️⃣ تحديث حالة القراءة (Read Receipts)
    socket.on("mark-as-read", async ({ messageIds, userId }) => {
      try {
        if (!messageIds || !Array.isArray(messageIds) || !userId) {
          console.error("❌ mark-as-read: invalid data");
          return;
        }

        await Message.updateMany(
          { _id: { $in: messageIds }, receiver: userId },
          { isRead: true, readAt: new Date() }
        );

        // إشعار المرسل
        const messages = await Message.find({ _id: { $in: messageIds } });
        messages.forEach((msg) => {
          const senderSocketId = onlineUsers.get(msg.sender.toString());
          if (senderSocketId) {
            io.to(senderSocketId).emit("message-read", {
              messageId: msg._id,
              readAt: new Date(),
            });
          }
        });

        console.log(`✅ Marked ${messageIds.length} messages as read`);
      } catch (err) {
        console.error("❌ Error in mark-as-read:", err.message);
      }
    });

    // 5️⃣ قطع الاتصال (Disconnect)
    socket.on("disconnect", async () => {
      try {
        const userId = socket.userId;
        if (userId) {
          onlineUsers.delete(userId);

          // تحديث حالة المستخدم
          await User.findByIdAndUpdate(userId, {
            isOnline: false,
            lastSeen: new Date(),
            socketId: null,
          });

          // إشعار كل المستخدمين
          io.emit("user-status-change", {
            userId,
            isOnline: false,
            lastSeen: new Date(),
          });

          console.log(`❌ User ${userId} disconnected`);
        }
      } catch (err) {
        console.error("❌ Error in disconnect:", err.message);
      }
    });
  });
};

module.exports = socketHandler;