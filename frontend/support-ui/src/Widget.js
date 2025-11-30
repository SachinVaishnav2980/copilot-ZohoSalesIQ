import { useState } from "react";
import ChatWindow from "./components/ChatWindow";
import "./Widget.css";

export default function Widget() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Floating chat bubble */}
      <div className="zsiq-launcher" onClick={() => setOpen(!open)}>
        <img
          src="https://cdn-icons-png.flaticon.com/512/9131/9131529.png"
          alt="chat"
          className="zsiq-launcher-icon"
        />
      </div>

      {/* Chat Window */}
      {open && (
        <div className="zsiq-window">
          <ChatWindow close={() => setOpen(false)} />
        </div>
      )}
    </>
  );
}
