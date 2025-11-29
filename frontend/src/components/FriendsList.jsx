// FriendsList.jsx
import React from "react";

export default function FriendsList({ friends }) {
  return (
    <div className="flex-1 overflow-y-auto">
      {friends.map((friend) => (
        <div
          key={friend.id}
          className="flex items-center gap-3 p-4 cursor-pointer hover:bg-violet-100 dark:hover:bg-purple-50 border-b border-violet-200 dark:border-purple-200"
        >
          <img
            src={friend.image}
            className="w-12 h-12 rounded-full"
            alt={friend.name}
          />
          <div>
            <h4 className="font-semibold text-purple-900 dark:text-purple-900">
              {friend.name}
            </h4>
            <p className="text-sm text-purple-500 dark:text-purple-300">
              {friend.lastMessage}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
