// frontend/src/components/ActiveFriends.jsx
import React from "react";

export default function ActiveFriends({
  friends,
  handleSelectFriend,
  currentFriend,
}) {
  const allFriends = friends;

  return (
    <div className="px-4 py-2">
      <h3 className="text-sm text-purple-700 dark:text-purple-400 font-medium mb-2">
        Active now
      </h3>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {allFriends.map((friend) => {
          const isSelected = currentFriend?._id === friend.id;
          return (
            <div
              key={friend.id}
              onClick={() => handleSelectFriend({ ...friend, _id: friend.id })}
              className="flex flex-col items-center cursor-pointer group"
            >
              <div className="relative">
                <img
                  src={friend.image}
                  className="w-10 h-10 rounded-full border-2 border-white dark:border-gray-700 hover-scale transition-all duration-300"
                  alt={friend.name}
                />
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full group-hover:bg-green-400 transition-colors duration-200 status-online"></span>
              </div>
              <span className="text-xs text-gray-700 dark:text-cyan-500 mt-1 font-medium">
                {friend.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
