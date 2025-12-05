// frontend/src/components/Messenger.jsx
import { useSelector } from "react-redux";
import React, { useState } from "react";
import ActiveFriends from "./ActiveFriends";
import FriendsList from "./FriendsList";
import ChatArea from "./ChatArea";
import AboutPanel from "./AboutPanel";

export default function Messenger() {
  const { username, image } = useSelector((state) => state.user);
  const userImage = image || "https://picsum.photos/40";

  const [currentFriend, setCurrentFriend] = useState(null);
  const [messages, setMessages] = useState([]);
  const [showAbout, setShowAbout] = useState(false);

  const allFriends = [
    {
      id: 1,
      name: "Alice",
      image: "https://picsum.photos/40?random=1",
      lastMessage: "Hello!",
    },
    {
      id: 2,
      name: "Bob",
      image: "https://picsum.photos/40?random=2",
      lastMessage: "How are you?",
    },
    {
      id: 3,
      name: "Charlie",
      image: "https://picsum.photos/40?random=3",
      lastMessage: "See you soon",
    },
    {
      id: 4,
      name: "David",
      image: "https://picsum.photos/40?random=4",
      lastMessage: "Good morning",
    },
  ];

  const toggleAbout = () => setShowAbout(!showAbout);

  const handleSelectFriend = (friend) => {
    if (currentFriend?._id === friend._id) {
      // نفس الصديق: إلغاء الاختيار
      setCurrentFriend(null);
      setShowAbout(false);
      setMessages([]);
    } else {
      setCurrentFriend(friend);
      setShowAbout(true);
    }
  };

  return (
    <div className="w-full h-screen flex bg-violet-50 dark:bg-purple-100 overflow-hidden transition-colors duration-300">
      {/* Left Sidebar */}
      <aside className="w-1/3 max-w-sm bg-white dark:bg-purple-50 border-r border-violet-200 dark:border-purple-200 flex flex-col">
        <div className="p-4 flex items-center justify-between border-b border-violet-200 dark:border-purple-200 bg-purple-50 dark:bg-purple-50">
          <div className="flex items-center gap-3">
            <img
              src={userImage}
              alt="User"
              className="w-10 h-10 rounded-full object-cover"
            />
            <span className="font-semibold text-lg text-purple-900 dark:text-purple-900">
              {username || "User"}
            </span>
          </div>
        </div>

        <ActiveFriends
          friends={allFriends.slice(0, 3)}
          handleSelectFriend={handleSelectFriend}
          currentFriend={currentFriend}
        />
        <FriendsList
          handleSelectFriend={handleSelectFriend}
          currentFriend={currentFriend}
        />
      </aside>

      {/* Chat + AboutPanel */}
      <div className="flex-1 flex flex-row transition-all duration-300">
        {currentFriend ? (
          <>
            <ChatArea
              currentFriend={currentFriend}
              userImage={userImage}
              messages={messages}
              setMessages={setMessages}
              toggleAbout={toggleAbout}
            />
            <AboutPanel
              currentFriend={currentFriend}
              messages={messages}
              show={showAbout}
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-purple-700 dark:text-purple-200 text-lg font-semibold">
            No friend selected. Please choose a friend to start chatting.
          </div>
        )}
      </div>
    </div>
  );
}
