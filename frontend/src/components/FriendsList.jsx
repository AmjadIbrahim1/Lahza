// frontend/src/components/FriendsList.jsx

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUsersThunk } from "../features/userSlice";

export default function FriendsList() {
  const dispatch = useDispatch();

  const { allUsers, username, status } = useSelector((state) => state.user);

  // جلب كل المستخدمين عند فتح الصفحة
  useEffect(() => {
    dispatch(fetchUsersThunk());
  }, [dispatch]);

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Loading State */}
      {status === "loading" && (
        <p className="text-center p-4 text-purple-600 font-semibold">
          Loading users...
        </p>
      )}

      {/* عرض المستخدمين */}
      {allUsers
        .filter((user) => user.username !== username) // إخفاء المستخدم الحالي
        .map((friend) => (
          <div
            key={friend._id}
            className="flex items-center gap-3 p-4 cursor-pointer hover:bg-violet-100 border-b border-violet-200"
          >
            <img
              src={friend.image}
              className="w-12 h-12 rounded-full"
              alt={friend.username}
            />
            <div>
              <h4 className="font-semibold text-purple-900">
                {friend.username}
              </h4>
              <p className="text-sm text-purple-500">{friend.email}</p>
            </div>
          </div>
        ))}
    </div>
  );
}
