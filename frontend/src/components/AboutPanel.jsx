import React, { useState } from "react";

export default function AboutPanel({ currentFriend, messages, show }) {
  const [activePanel, setActivePanel] = useState(null);

  const togglePanel = (panel) => {
    setActivePanel(activePanel === panel ? null : panel);
  };

  if (!currentFriend) return null;

  const sharedImages = (messages || [])
    .filter((msg) => msg.image)
    .map((msg) => msg.image);

  return (
    <aside
      className={`
        bg-white dark:bg-purple-50 border-l border-violet-200 dark:border-purple-200 p-4 flex flex-col
        transition-all duration-300 overflow-hidden
        ${show ? "w-1/4 max-w-xs" : "w-0"}
      `}
    >
      {show && (
        <>
          <h3 className="font-semibold text-purple-900 dark:text-purple-900 text-lg mb-4">
            {currentFriend.username ||
              currentFriend.name ||
              "No friend selected"}
          </h3>
          <img
            src={currentFriend.image || "https://picsum.photos/40"}
            alt={currentFriend.username || currentFriend.name}
            className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
          />
          <div className="space-y-3 mb-4">
            <div>
              <p className="text-sm text-purple-500 dark:text-purple-400">
                Name
              </p>
              <p className="text-purple-900 dark:text-purple-900 font-medium">
                {currentFriend.name || currentFriend.username}
              </p>
            </div>
            <div>
              <p className="text-sm text-purple-500 dark:text-purple-400">
                Status
              </p>
              <p className="text-green-500 font-medium">Active</p>
            </div>
            <div>
              <p className="text-sm text-purple-500 dark:text-purple-400">
                Last Message
              </p>
              <p className="text-purple-900 dark:text-purple-900 font-medium">
                {currentFriend.lastMessage || "No messages yet"}
              </p>
            </div>
          </div>

          {/* Collapsible Sections */}
          <div className="space-y-2">
            <div>
              <button
                className="w-full text-left px-3 py-2 bg-violet-100 dark:bg-purple-600 rounded-lg text-purple-900 dark:text-purple-100 font-medium"
                onClick={() => togglePanel("customize")}
              >
                Customize Chat
              </button>
              {activePanel === "customize" && (
                <div className="p-3 bg-violet-50 dark:bg-purple-50 text-purple-900 dark:text-purple-900 rounded-b-lg">
                  Here you can customize your chat appearance, colors, and
                  fonts.
                </div>
              )}
            </div>

            <div>
              <button
                className="w-full text-left px-3 py-2 bg-violet-100 dark:bg-purple-600 rounded-lg text-purple-900 dark:text-purple-100 font-medium"
                onClick={() => togglePanel("privacy")}
              >
                Privacy and Support
              </button>
              {activePanel === "privacy" && (
                <div className="p-3 bg-violet-50 dark:bg-purple-50 text-purple-900 dark:text-purple-900 rounded-b-lg">
                  Here you can manage privacy settings and access support
                  options.
                </div>
              )}
            </div>

            <div>
              <button
                className="w-full text-left px-3 py-2 bg-violet-100 dark:bg-purple-600 rounded-lg text-purple-900 dark:text-purple-100 font-medium"
                onClick={() => togglePanel("media")}
              >
                Shared Media
              </button>
              {activePanel === "media" && (
                <div className="p-3 bg-violet-50 dark:bg-purple-50 text-purple-900 dark:text-purple-900 rounded-b-lg grid grid-cols-2 gap-2">
                  {sharedImages.length > 0 ? (
                    sharedImages.map((src, index) => (
                      <img
                        key={index}
                        src={src}
                        alt={`shared-${index}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                    ))
                  ) : (
                    <p>No shared media yet.</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </aside>
  );
}
