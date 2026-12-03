
import { useEffect, useMemo, useState } from "react";
import "../styles/AddFriendModal.css";

function AddFriendModal({ users = [], onClose, onSendRequest }) {
  const [search, setSearch] = useState("");
  const [sendingId, setSendingId] = useState(null);
  const [sentIds, setSentIds] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) => {
      const name = user.name || "";
      const surname = user.surname || "";
      const username = user.username || "";

      const fullName = `${name} ${surname}`.trim();

      return (
        !query ||
        fullName.toLowerCase().includes(query) ||
        username.toLowerCase().includes(query)
      );
    });
  }, [users, search]);

  async function handleAddFriend(user) {
    const userId = user._id || user.id || user.userId;

    if (!userId || sendingId !== null) return;

    setSendingId(userId);
    setError("");

    try {
      // Մի փոքր ժամանակ ենք տալիս Sending...-ին երևալու համար
      await new Promise((resolve) => setTimeout(resolve, 300));

      await onSendRequest(userId);

      setSentIds((previous) =>
        previous.includes(userId)
          ? previous
          : [...previous, userId]
      );
    } catch (err) {
      setError(err.message || "Could not send friend request.");
    } finally {
      setSendingId(null);
    }
  }

  return (
    <div
      className="add-friend-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="add-friend-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-friend-title"
      >
        <header className="add-friend-header">
          <div className="add-friend-heading">
            <div className="add-friend-icon">✦</div>

            <div>
              <p className="add-friend-eyebrow">
                MAKE NEW CONNECTIONS
              </p>

              <h2 id="add-friend-title">
                Add Friends
              </h2>

              <p className="add-friend-subtitle">
                Find people and start new conversations.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="add-friend-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </header>

        <div className="add-friend-search">
          <span>⌕</span>

          <input
            type="search"
            placeholder="Search by name or username..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setError("");
            }}
            autoFocus
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <div className="add-friend-list-header">
          <span>PEOPLE YOU MAY KNOW</span>
          <span>{filteredUsers.length} USERS</span>
        </div>

        {error && (
          <p className="add-friend-error" role="alert">
            {error}
          </p>
        )}

        <div className="add-friend-users">
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user, index) => {
              const userId =
                user._id || user.id || user.userId;

              const name = user.name || "";
              const surname = user.surname || "";
              const username = user.username || "";

              const displayName =
                `${name} ${surname}`.trim() ||
                username ||
                "Unknown user";

              const isSent = sentIds.includes(userId);
              const isSending = sendingId === userId;

              return (
                <article
                  className="add-friend-user"
                  key={userId || index}
                >
                  <div className="add-friend-avatar">
                    {displayName.charAt(0).toUpperCase()}
                  </div>

                  <div className="add-friend-user-info">
                    <h3>{displayName}</h3>

                    <p>
                      {username
                        ? `@${username}`
                        : "Chatapp member"}
                    </p>
                  </div>

                  <button
                    type="button"
                    className={`add-friend-action ${
                      isSent ? "request-sent" : ""
                    }`}
                    onClick={() => handleAddFriend(user)}
                    disabled={isSent || isSending || !userId}
                  >
                    {isSending
                      ? "Sending..."
                      : isSent
                        ? "✓ Sent"
                        : "+ Add"}
                  </button>
                </article>
              );
            })
          ) : (
            <div className="add-friend-empty">
              <div>⌕</div>

              <h3>
                {search
                  ? "No users found"
                  : "No users available"}
              </h3>

              <p>
                {search
                  ? "Try searching with another name or username."
                  : "There are no users to display right now."}
              </p>
            </div>
          )}
        </div>

        <footer className="add-friend-footer">
          <span>
            <span className="online-dot" />
            Find your people.
          </span>

          <button
            type="button"
            onClick={onClose}
          >
            Done
          </button>
        </footer>
      </section>
    </div>
  );
}

export default AddFriendModal;
