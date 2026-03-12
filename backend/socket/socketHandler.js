// backend/socket/socketHandler.js
const Message = require("../models/Message");
const User = require("../models/User");
const Friendship = require("../models/Friendship");

const onlineUsers = new Map();

const socketHandler = (io) => {
  io.on("connection", (socket) => {
    console.log(`✅ User connected: ${socket.id}`);

    socket.on("user-online", async (userId) => {
      try {
        if (!userId) {
          console.error("❌ user-online: userId is undefined");
          return;
        }

        onlineUsers.set(userId, socket.id);
        socket.userId = userId;

        await User.findByIdAndUpdate(userId, {
          isOnline: true,
          socketId: socket.id,
          lastSeen: new Date(),
        });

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

    socket.on("send-message", async (data) => {
      try {
        const { senderId, receiverId, text, image } = data;

        if (!senderId || !receiverId) {
          console.error("❌ send-message: missing senderId or receiverId");
          return;
        }

        // التحقق من الصداقة
        const friendship = await Friendship.findOne({
          $or: [
            { requester: senderId, recipient: receiverId, status: "accepted" },
            { requester: receiverId, recipient: senderId, status: "accepted" },
          ],
        });

        if (!friendship) {
          socket.emit("message-error", {
            error: "You can only message friends",
          });
          return;
        }

        const message = new Message({
          sender: senderId,
          receiver: receiverId,
          text: text || "",
          image: image || "",
        });

        await message.save();
        await message.populate("sender", "username email image");
        await message.populate("receiver", "username email image");

        const receiverSocketId = onlineUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit("receive-message", message);
        }

        socket.emit("message-sent", message);

        console.log(`📨 Message sent from ${senderId} to ${receiverId}`);
      } catch (err) {
        console.error("❌ Error in send-message:", err.message);
        socket.emit("message-error", { error: err.message });
      }
    });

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

    // إشعار طلب صداقة
    socket.on("friend-request-sent", ({ recipientId, notification }) => {
      try {
        const recipientSocketId = onlineUsers.get(recipientId);
        if (recipientSocketId) {
          io.to(recipientSocketId).emit("new-notification", notification);
        }
      } catch (err) {
        console.error("❌ Error in friend-request-sent:", err.message);
      }
    });

    // إشعار قبول الصداقة
    socket.on(
      "friend-request-accepted",
      ({ requesterId, notification, friendship }) => {
        try {
          const requesterSocketId = onlineUsers.get(requesterId);
          if (requesterSocketId) {
            io.to(requesterSocketId).emit("new-notification", notification);
            io.to(requesterSocketId).emit("friendship-accepted", friendship);
          }
        } catch (err) {
          console.error("❌ Error in friend-request-accepted:", err.message);
        }
      }
    );

    socket.on("disconnect", async () => {
      try {
        const userId = socket.userId;
        if (userId) {
          onlineUsers.delete(userId);

          await User.findByIdAndUpdate(userId, {
            isOnline: false,
            lastSeen: new Date(),
            socketId: null,
          });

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
