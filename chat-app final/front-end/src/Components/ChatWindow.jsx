
import { useEffect, useRef, useState } from "react";
import "../styles/ChatWindow.css";

function getMessageText(message) {
  return (
    message?.text ||
    message?.content ||
    message?.message ||
    ""
  );
}

function isMyMessage(message) {
  return (
    message?.isMine === true ||
    message?.fromMe === true ||
    message?.sender === "me" ||
    message?.senderType === "me"
  );
}

function ChatWindow({ friend, messages = [] }) {
  const [text, setText] = useState("");
  const messagesEndRef = useRef(null);

  const name =
    friend?.username ||
    friend?.name ||
    friend?.fullName ||
    friend?.firstName ||
    "User";

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  function handleSubmit(e) {
    e.preventDefault();
    // Message sending is disabled.
  }

  return (
    <div className="chat-window">

      {/* Header */}
      <header className="chat-window-header">
        <div className="chat-user-info">
          <div className="chat-user-avatar">
            {name.charAt(0).toUpperCase()}
          </div>

          <div>
            <h2>{name}</h2>
            <span className="chat-user-status">
              Friend
            </span>
          </div>
        </div>

        <div className="chat-header-actions">
          <button type="button" title="More options">
            ⋯
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="chat-no-messages">
            <div className="chat-no-messages-icon">
              ✦
            </div>

            <h3>Start a conversation</h3>

            <p>
              Send your first message to {name}.
            </p>
          </div>
        ) : (
          <div className="messages-list">
            {messages.map((message, index) => {
              const mine = isMyMessage(message);

              return (
                <div
                  key={message._id || message.id || index}
                  className={`message-row ${
                    mine ? "my-message-row" : "friend-message-row"
                  }`}
                >
                  {!mine && (
                    <div className="message-avatar">
                      {name.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div
                    className={`message-bubble ${
                      mine ? "my-message" : "friend-message"
                    }`}
                  >
                    <p>{getMessageText(message)}</p>

                    <span className="message-time">
                      {message.createdAt
                        ? new Date(message.createdAt).toLocaleTimeString(
                            [],
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )
                        : ""}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        className="chat-input-area"
        onSubmit={handleSubmit}
      >
        <div className="chat-input-wrapper">
          <input
            type="text"
            placeholder={`Message ${name}...`}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <button
            type="submit"
            disabled={!text.trim()}
            title="Send message"
          >
            ➤
          </button>
        </div>

        <small>
          Press Enter to send
        </small>
      </form>

    </div>
  );
}

export default ChatWindow;
