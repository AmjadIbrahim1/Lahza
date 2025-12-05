// frontend/src/components/FriendsList.jsx
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUsersThunk } from "../features/userSlice";
import { FiSearch } from "react-icons/fi";

export default function FriendsList({ handleSelectFriend, currentFriend }) {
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

      {status === "loading" && (
        <p className="text-center p-4 text-purple-600 font-semibold">
          Loading users...
        </p>
      )}

      {filteredUsers.map((friend) => {
        const isSelected = currentFriend?._id === friend._id;
        return (
          <div
            key={friend._id}
            onClick={() => handleSelectFriend(friend)}
            className={`relative flex items-center gap-3 p-4 cursor-pointer hover:bg-purple-100 border-b border-purple-200 rounded transition-colors duration-200 ${
              isSelected ? "bg-purple-200 dark:bg-purple-600" : ""
            }`}
          >
            <img
              src={friend.image}
              className="w-12 h-12 rounded-full"
              alt={friend.username}
            />
            <div className="flex-1">
              <h4 className="font-semibold text-purple-900">
                {friend.username}
              </h4>
              <p className="text-sm text-purple-500">{friend.email}</p>
            </div>
          </div>
        );
      })}

      {filteredUsers.length === 0 && status !== "loading" && (
        <p className="text-center p-4 text-gray-500">No friends found.</p>
      )}
    </div>
  );
}
