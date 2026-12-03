import { useEffect, useState } from "react";
import { connectSocket } from "../services/socket";

import {
  getUsers,
  getFriends,
  getFriendRequests,
  getChats,
  sendFriendRequest,
  updateFriendRequest,
} from "../services/api";

import AddFriendModal from "../Components/AddFriendModal";
import RequestsModal from "../Components/RequestsModal";
import ChatWindow from "../Components/ChatWindow";

import "../styles/ChatPage.css";

// Get user ID
function getUserId(user) {
  return (
    user?._id ||
    user?.id ||
    user?.userId ||
    user?.user?._id ||
    user?.user?.id
  );
}

// Get user's name
function getUserName(user) {
  const person = user?.user || user?.friend || user;

  return (
    person?.username ||
    person?.name ||
    person?.fullName ||
    person?.firstName ||
    person?.email ||
    "User"
  );
}

// Find existing chat for a friend
function findFriendChat(friend, chats) {
  const friendId = String(getUserId(friend) || "");

  if (!friendId) return null;

  return chats.find((chat) => {
    const possibleUsers = [
      ...(Array.isArray(chat.users) ? chat.users : []),
      ...(Array.isArray(chat.participants)
        ? chat.participants
        : []),
      ...(Array.isArray(chat.members) ? chat.members : []),
      chat.friend,
      chat.user,
      chat.otherUser,
      chat.recipient,
    ].filter(Boolean);

    const hasFriend = possibleUsers.some((person) => {
      const id =
        typeof person === "object"
          ? getUserId(person)
          : person;

      return id && String(id) === friendId;
    });

    const directId =
      chat.friendId ||
      chat.userId ||
      chat.otherUserId ||
      chat.recipientId;

    return (
      hasFriend ||
      String(directId || "") === friendId
    );
  }) || null;
}

// Get chat messages
function getChatMessages(chat) {
  if (!chat) return [];

  return (
    chat.messages ||
    chat.data?.messages ||
    []
  );
}

// Get last message preview
function getLastMessage(chat) {
  const messages = getChatMessages(chat);

  if (messages.length > 0) {
    const last = messages[messages.length - 1];

    return (
      last.text ||
      last.content ||
      last.message ||
      "No messages yet"
    );
  }

  if (!chat) return "No messages yet";

  const message =
    chat.lastMessage ||
    chat.latestMessage ||
    chat.last_message;

  return (
    message?.text ||
    message?.content ||
    message?.message ||
    "No messages yet"
  );
}

function ChatPage({ token, onLogout }) {
  const [users, setUsers] = useState([]);
  const [friends, setFriends] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [chats, setChats] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);

  const [showAddFriend, setShowAddFriend] = useState(false);
  const [showRequests, setShowRequests] = useState(false);

  // Selected friend
  const [selectedFriend, setSelectedFriend] = useState(null);

  // Load users
  async function loadUsers() {
    try {
      const result = await getUsers();

      setUsers(
        Array.isArray(result)
          ? result
          : result.users || result.data || []
      );
    } catch (error) {
      console.error("Users loading error:", error);
    }
  }

  // Load friends
  async function loadFriends() {
    try {
      const result = await getFriends();

      setFriends(
        Array.isArray(result)
          ? result
          : result.friends || result.data || []
      );
    } catch (error) {
      console.error("Friends loading error:", error);
    }
  }

  // Load incoming friend requests
  async function loadFriendRequests() {
    try {
      const result = await getFriendRequests();

      setFriendRequests(
        Array.isArray(result)
          ? result
          : result.requests || result.data || []
      );
    } catch (error) {
      console.error("Friend requests loading error:", error);
    }
  }

  // Load chats
  async function loadChats() {
    try {
      const result = await getChats();

      setChats(
        Array.isArray(result)
          ? result
          : result.chats || result.data || []
      );
    } catch (error) {
      console.error("Chats loading error:", error);
    }
  }
  
// Send friend request
async function handleSendFriendRequest(userId) {
  try {
    const result = await sendFriendRequest(userId);
    return result;
  } catch (error) {
    console.error("Send friend request error:", error);
    throw error;
  }
}
  // Accept or reject friend request
  async function handleUpdateFriendRequest(id, decision) {
    try {
      await updateFriendRequest(id, decision);

      await Promise.all([
        loadFriendRequests(),
        loadFriends(),
        loadChats(),
      ]);
    } catch (error) {
      console.error("Friend request update error:", error);
    }
  }

  // Socket.IO connection
  useEffect(() => {
    if (!token) return;

    loadUsers();
    loadFriends();
    loadFriendRequests();
    loadChats();

    const connection = connectSocket(token);

    connection.on("private_message", () => {
      loadChats();
    });

    connection.on("friend_request", () => {
      loadFriendRequests();
    });

    connection.on("friend_request_updated", () => {
      loadFriendRequests();
      loadFriends();
      loadChats();
    });

    connection.on("chat_created", () => {
      loadChats();
    });

    connection.on("online_users", (users) => {
      setOnlineUsers(users);
    });

    return () => {
      connection.disconnect();
    };
  }, [token]);

  // Remove duplicate friends
  const uniqueFriends = friends.filter((friend, index, self) => {
    const id = getUserId(friend);

    return (
      id &&
      self.findIndex(
        (item) =>
          String(getUserId(item)) === String(id)
      ) === index
    );
  });

  // Selected friend's ID
  const selectedFriendId = selectedFriend
    ? String(getUserId(selectedFriend))
    : null;

  // Selected friend's messages
  const selectedChat = selectedFriend
    ? findFriendChat(selectedFriend, chats)
    : null;

  const selectedMessages = getChatMessages(selectedChat);

  return (
    <>
      <main className="chat-page">

        {/* Sidebar */}
        <aside className="chat-sidebar">

          <div className="chat-brand">
            <div className="brand-icon">C</div>

            <span>
              chat<span className="brand-accent">app</span>
            </span>
          </div>

          {/* Sidebar actions */}
          <div className="sidebar-actions">

            <button
              type="button"
              title="Add friends"
              onClick={() => setShowAddFriend(true)}
            >
              <span>＋</span> Add friends
            </button>

            <button
              type="button"
              title="Friend requests"
              onClick={() => setShowRequests(true)}
            >
              <span>♧</span> Requests
            </button>

          </div>

          {/* Friends list */}
          <div className="friends-section">

            <p className="section-label">MESSAGES</p>

            {uniqueFriends.length === 0 ? (
              <div className="empty-friends">
                <span>✦</span>
                <p>No conversations yet</p>
                <small>
                  Add a friend to start chatting.
                </small>
              </div>
            ) : (

              <div className="message-contacts">

                {uniqueFriends.map((friend) => {
                  const friendId = String(getUserId(friend));
                  const name = getUserName(friend);

                  const chat = findFriendChat(friend, chats);

                  const isActive =
                    selectedFriendId === friendId;

                  return (
                    <div
                      className={`message-contact ${
                        isActive ? "active-contact" : ""
                      }`}
                      key={friendId}
                      onClick={() => setSelectedFriend(friend)}
                    >

                      <div className="contact-avatar">
                        {name.charAt(0).toUpperCase()}
                      </div>

                      <div className="contact-info">

                        <p className="contact-name">
                          {name}
                        </p>

                        <small className="contact-preview">
                          {getLastMessage(chat)}
                        </small>

                      </div>

                    </div>
                  );
                })}

              </div>
            )}

          </div>

          {/* Logout */}
          <button
            className="logout-button"
            type="button"
            onClick={onLogout}
          >
            <span>↪</span> Log out
          </button>

        </aside>

        {/* Main chat */}
        <section
          className={`chat-main ${
            selectedFriend ? "has-active-chat" : ""
          }`}
        >

          {selectedFriend ? (

            <ChatWindow
              friend={selectedFriend}
              messages={selectedMessages}
            />

          ) : (

            <div className="chat-empty-state">

              <div className="empty-chat-icon">✉</div>

              <h1>
                Your conversations, all in one place.
              </h1>

              <p>
                Choose a friend from the sidebar to start a conversation.
              </p>

            </div>

          )}

        </section>

      </main>

      {/* Add Friend Modal */}
      {showAddFriend && (
        <AddFriendModal
          users={users}
          onClose={() => setShowAddFriend(false)}
          onSendRequest={handleSendFriendRequest}
        />
      )}

      {/* Friend Requests Modal */}
      {showRequests && (
        <RequestsModal
          requests={friendRequests}
          onClose={() => setShowRequests(false)}
          onDecision={handleUpdateFriendRequest}
        />
      )}
    </>
  );
}

export default ChatPage;
