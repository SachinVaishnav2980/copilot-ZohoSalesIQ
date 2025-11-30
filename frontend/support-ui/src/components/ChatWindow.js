import { useState, useRef, useEffect } from "react";
import axios from "axios";
import OrderStatusCard from "./OrderStatusCard";
import TicketTimeline from "./TicketTimeline";
import "./ChatWindow.css";

export default function ChatWindow({ close }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    // Focus input when window opens
    if (!isMinimized) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isMinimized]);

  function renderMessage(msg, index) {
    if (msg.type === "order_status") return <OrderStatusCard order={msg.data} />;
    if (msg.type === "ticket_timeline") return <TicketTimeline tickets={msg.data} />;
    return <div className="message-text">{msg.text}</div>;
  }

  async function send() {
    if (!input.trim() || typing) return;

    const userMsg = { from: "user", type: "text", text: input };
    setMessages((m) => [...m, userMsg]);

    const query = input;
    setInput("");
    setTyping(true);

    try {
      const apiUrl = process.env.REACT_APP_API_URL || "http://localhost:8000";
      const res = await axios.post(`${apiUrl}/api/agent`, {
        message: query,
        context: {},
      });

      setTyping(false);

      // Add text reply with slight delay for animation
      setTimeout(() => {
        setMessages((m) => [
          ...m,
          { from: "bot", type: "text", text: res.data.reply },
        ]);

        // Add any UI cards with staggered animation
        if (res.data.ui) {
          res.data.ui.forEach((card, idx) => {
            setTimeout(() => {
              setMessages((m) => [...m, card]);
            }, (idx + 1) * 200);
          });
        }
      }, 100);
    } catch (err) {
      setTyping(false);
      console.error("Chat error:", err);
      
      // Better error handling for network errors
      let errorMessage = "⚠️ Sorry, I encountered an error. Please try again.";
      
      if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error') || !err.response) {
        errorMessage = "🔌 Network Error: Unable to connect to the server. Please make sure the backend server is running on port 8000.";
      } else if (err.response?.data?.reply) {
        errorMessage = err.response.data.reply;
      } else if (err.response?.data?.text) {
        errorMessage = err.response.data.text;
      } else if (err.response?.data?.error) {
        errorMessage = `Error: ${err.response.data.error}`;
      } else if (err.message) {
        errorMessage = `Error: ${err.message}`;
      }
      
      setMessages((m) => [
        ...m,
        { from: "bot", type: "text", text: errorMessage },
      ]);
    }
  }

  return (
    <div className={`zsiq-window ${isMinimized ? "minimized" : ""}`}>
      <div className="zsiq-header">
        <div className="zsiq-header-content">
          <div className="zsiq-avatar-header">🤖</div>
          <div className="zsiq-header-text">
            <div className="zsiq-title">AI Support Co-Pilot</div>
            <div className="zsiq-sub">
              {typing ? "Typing..." : "Always here to help"}
            </div>
          </div>
        </div>
        <div className="zsiq-header-actions">
          <button
            className="zsiq-minimize"
            onClick={() => setIsMinimized(!isMinimized)}
            title={isMinimized ? "Maximize" : "Minimize"}
          >
            {isMinimized ? "□" : "−"}
          </button>
          <button className="zsiq-close" onClick={close} title="Close">
            ×
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Messages */}
          <div className="zsiq-messages">
            {messages.length === 0 && (
              <div className="welcome-message">
                <div className="welcome-icon">👋</div>
                <div className="welcome-text">
                  <h3>Welcome!</h3>
                  <p>How can I help you today?</p>
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={i}
                className={`msg-row ${msg.from}`}
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="avatar">{msg.from === "user" ? "👤" : "🤖"}</div>
                <div className="msg-bubble">{renderMessage(msg, i)}</div>
              </div>
            ))}

            {typing && (
              <div className="msg-row bot typing">
                <div className="avatar">🤖</div>
                <div className="msg-bubble">
                  <div className="typing-dots">
                    <div className="dot"></div>
                    <div className="dot"></div>
                    <div className="dot"></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef}></div>
          </div>

          {/* Input */}
          <div className="zsiq-input-box">
            <input
              ref={inputRef}
              value={input}
              placeholder="Type your message..."
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              disabled={typing}
            />
            <button
              onClick={send}
              disabled={!input.trim() || typing}
              className="send-button"
              title="Send message"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
