// src/components/ChatWidget.js
import ChatWindow from "./ChatWindow";
import "./ChatWidget.css";

export default function ChatWidget({ open, setOpen }) {
  return (
    <>
      {/* Floating Button */}
      {!open && (
        <button 
          className="zsiq-launcher" 
          onClick={() => setOpen(true)}
          aria-label="Open chat"
        >
          <span className="icon">💬</span>
        </button>
      )}

      {/* Chat Window */}
      {open && <ChatWindow close={() => setOpen(false)} />}
    </>
  );
}
