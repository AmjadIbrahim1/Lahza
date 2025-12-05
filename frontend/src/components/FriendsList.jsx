// frontend/src/components/FriendsList.jsx
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUsersThunk } from "../features/userSlice";
import { FiSearch } from "react-icons/fi"; // أيقونة البحث

export default function FriendsList({ openChatWith }) {
  const dispatch = useDispatch();
  const { allUsers, username, status } = useSelector((state) => state.user);
  const [search, setSearch] = useState("");

  useEffect(() => {
    dispatch(fetchUsersThunk());
  }, [dispatch]);

  const filteredUsers = allUsers
    .filter((user) => user.username !== username)
    .filter((user) =>
      user.username.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div className="flex-1 flex flex-col overflow-y-auto p-4">
      {/* Modern Search Input */}
      <div className="relative mb-4">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search friends..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent shadow-sm placeholder-gray-400 transition-all duration-200"
        />
      </div>

      {/* Loading State */}
      {status === "loading" && (
        <p className="text-center p-4 text-purple-600 font-semibold">
          Loading users...
        </p>
      )}

      {/* Display Users */}
      {filteredUsers.map((friend) => (
        <div
          key={friend._id}
          className="relative flex items-center gap-3 p-4 cursor-pointer hover:bg-purple-50 border-b border-purple-200 rounded transition-colors duration-200"
        >
          <div className="relative">
            <img
              src={friend.image}
              className="w-12 h-12 rounded-full"
              alt={friend.username}
            />
            <span
              className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                friend.online ? "bg-green-500" : "bg-gray-400"
              }`}
            ></span>
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-purple-900">{friend.username}</h4>
            <p className="text-sm text-purple-500">{friend.email}</p>
          </div>
          <button
            className="ml-auto text-purple-700 hover:underline font-medium"
            onClick={() => openChatWith(friend)}
          >
            Message
          </button>
        </div>
      ))}

      {filteredUsers.length === 0 && status !== "loading" && (
        <p className="text-center p-4 text-gray-500">No friends found.</p>
      )}
    </div>
  );
}
