import React from "react";
import { User, Mail, Clock } from "lucide-react";

export default function AboutPanel({ currentFriend, show }) {
  if (!show || !currentFriend) return null;

  return (
    <div className="w-80 border-l border-violet-200 dark:border-purple-200 bg-white dark:bg-purple-50 p-6 overflow-y-auto transition-all duration-300">
      <div className="flex flex-col items-center">
        <img
          src={currentFriend.image || "https://picsum.photos/80"}
          className="w-24 h-24 rounded-full mb-4"
          alt={currentFriend.username}
        />
        <h3 className="text-xl font-semibold text-purple-900 dark:text-purple-900 mb-2">
          {currentFriend.username}
        </h3>

        <div className="w-full mt-6 space-y-4">
          <div className="flex items-center gap-3 text-purple-700 dark:text-purple-700">
            <User size={18} />
            <span className="text-sm">Username: {currentFriend.username}</span>
          </div>
          <div className="flex items-center gap-3 text-purple-700 dark:text-purple-700">
            <Mail size={18} />
            <span className="text-sm">{currentFriend.email}</span>
          </div>
          <div className="flex items-center gap-3 text-purple-700 dark:text-purple-700">
            <Clock size={18} />
            <span className="text-sm">Online</span>
          </div>
        </div>
      </div>
    </div>
  );
}
