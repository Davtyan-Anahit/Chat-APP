
import { useEffect, useMemo, useState } from "react";
import "../styles/RequestsModal.css";

function RequestsModal({
  requests = [],
  onClose,
  onDecision,
}) {
  const [loadingId, setLoadingId] = useState(null);
  const [error, setError] = useState("");
  const [processedIds, setProcessedIds] = useState([]);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  const normalizedRequests = useMemo(() => {
    return requests.map((request) => {
      const sender =
        request.sender ||
        request.from ||
        request.requester ||
        request.user ||
        (typeof request.senderId === "object"
          ? request.senderId
          : {});

      const id =
        request._id ||
        request.id ||
        request.requestId;

      const name = sender.name || "";
      const surname = sender.surname || "";
      const username = sender.username || "";

      const displayName =
        `${name} ${surname}`.trim() ||
        username ||
        "Unknown user";

      return {
        id,
        displayName,
        username,
        initial: displayName.charAt(0).toUpperCase(),
      };
    });
  }, [requests]);

  async function handleDecision(id, decision) {
    if (!id || loadingId !== null) return;

    setLoadingId(id);
    setError("");

    try {
      await onDecision(id, decision);

      setProcessedIds((previous) => [...previous, id]);
    } catch (err) {
      setError(
        err.message || "Could not update friend request."
      );
    } finally {
      setLoadingId(null);
    }
  }

  const visibleRequests = normalizedRequests.filter(
    (request) => !processedIds.includes(request.id)
  );

  return (
    <div
      className="requests-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="requests-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="requests-title"
      >
        <header className="requests-header">
          <div className="requests-heading">
            <div className="requests-icon">♧</div>

            <div>
              <p className="requests-eyebrow">
                YOUR CONNECTIONS
              </p>

              <h2 id="requests-title">
                Friend Requests
              </h2>

              <p className="requests-subtitle">
                People who want to connect with you.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="requests-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </header>

        <div className="requests-list-header">
          <span>INCOMING REQUESTS</span>
          <span>{visibleRequests.length} REQUESTS</span>
        </div>

        {error && (
          <p className="requests-error" role="alert">
            {error}
          </p>
        )}

        <div className="requests-list">
          {visibleRequests.length > 0 ? (
            visibleRequests.map((request, index) => {
              const isLoading = loadingId === request.id;

              return (
                <article
                  className="request-user"
                  key={request.id || index}
                >
                  <div className="request-avatar">
                    {request.initial}
                  </div>

                  <div className="request-user-info">
                    <h3>{request.displayName}</h3>

                    <p>
                      {request.username
                        ? `@${request.username}`
                        : "Chatapp member"}
                    </p>
                  </div>

                  <div className="request-actions">
                    <button
                      type="button"
                      className="request-accept"
                      disabled={loadingId !== null || !request.id}
                      onClick={() =>
                        handleDecision(request.id, "ACCEPTED")
                      }
                    >
                      {isLoading ? "..." : "✓"}
                      <span>Accept</span>
                    </button>

                    <button
                      type="button"
                      className="request-reject"
                      disabled={loadingId !== null || !request.id}
                      onClick={() =>
                        handleDecision(request.id, "REJECTED")
                      }
                    >
                      <span>×</span>
                      Reject
                    </button>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="requests-empty">
              <div>✧</div>
              <h3>No pending requests</h3>
              <p>
                When someone sends you a friend request,
                it will appear here.
              </p>
            </div>
          )}
        </div>

        <footer className="requests-footer">
          <span>
            <span className="requests-online-dot" />
            Stay connected.
          </span>

          <button type="button" onClick={onClose}>
            Done
          </button>
        </footer>
      </section>
    </div>
  );
}

export default RequestsModal;
