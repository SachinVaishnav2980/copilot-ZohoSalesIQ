// src/App.js
import { useState, useEffect } from "react";
import ChatWidget from "./components/ChatWidget";
import LearnMorePage from "./components/LearnMorePage";
import "./App.css";

export default function App() {
  const [open, setOpen] = useState(false);
  const [showLearnMore, setShowLearnMore] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="app-background">
      {/* Animated Background Elements */}
      <div className="bg-animation">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
        <div className="floating-shape shape-4"></div>
        <div className="floating-shape shape-5"></div>
      </div>

      {/* Gradient Orb that follows mouse */}
      <div
        className="gradient-orb"
        style={{
          left: `${mousePosition.x}px`,
          top: `${mousePosition.y}px`,
        }}
      ></div>

      {/* Humanistic Robot Explainer when chat is open */}
      {open && (
        <div className="chat-background-animation">
          {/* Humanistic Animated Robot with Speech */}
          <div className="humanistic-robot-container">
            <div className="humanistic-robot">
              <div className="robot-face">
                <div className="robot-eyes">
                  <div className="robot-eye eye-left"></div>
                  <div className="robot-eye eye-right"></div>
                </div>
                <div className="robot-smile"></div>
              </div>
              <div className="robot-body-main">
                <div className="robot-chest-panel">
                  <div className="panel-light"></div>
                </div>
              </div>
              <div className="robot-arms-container">
                <div className="robot-arm arm-left"></div>
                <div className="robot-arm arm-right"></div>
              </div>
            </div>
            
            {/* Speech Bubble with Animated Text */}
            <div className="robot-speech-bubble">
              <div className="speech-content">
                <div className="speech-line line-1">👋 Hi! I'm your AI Support Co-Pilot</div>
                <div className="speech-line line-2">I can help you with:</div>
                <div className="speech-line line-3">📦 Order tracking & history</div>
                <div className="speech-line line-4">💳 Refunds & returns</div>
                <div className="speech-line line-5">🎫 Ticket management</div>
                <div className="speech-line line-6">🔍 Product information</div>
                <div className="speech-line line-7">⚡ 24/7 instant support</div>
                <div className="speech-line line-8">Just ask me anything!</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Landing Panel (Overview Screen) */}
      {!open && (
        <div className="landing-container">
          {/* Hero Section */}
          <div className="hero-section">
            <div className="hero-content">
              <div className="hero-badge">
                <span className="badge-icon">✨</span>
                <span>AI-Powered Support</span>
              </div>
              
              <h1 className="hero-title">
                <span className="title-line">AI Support</span>
                <span className="title-line gradient-text">Co-Pilot</span>
              </h1>
              
              <p className="hero-description">
                Your intelligent support assistant that handles refunds, orders,
                customer tickets, and more with the power of AI.
              </p>

              <div className="hero-actions">
                <button className="primary-btn" onClick={() => setOpen(true)}>
                  <span>Start Chatting</span>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="22" y1="2" x2="11" y2="13"></line>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                  </svg>
                </button>
                <button className="secondary-btn" onClick={() => setShowLearnMore(true)}>
                  <span>Learn More</span>
                </button>
              </div>
            </div>

            <div className="hero-visual">
              <div className="visual-container">
                <div className="visual-card card-1">
                  <div className="card-icon">💬</div>
                  <div className="card-text">Smart Chat</div>
                </div>
                <div className="visual-card card-2">
                  <div className="card-icon">🤖</div>
                  <div className="card-text">AI Agent</div>
                </div>
                <div className="visual-card card-3">
                  <div className="card-icon">⚡</div>
                  <div className="card-text">Fast Response</div>
                </div>
              </div>
            </div>
          </div>

          {/* Features Section */}
          <div className="features-section">
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3 className="feature-title">Intelligent</h3>
              <p className="feature-description">
                Understands context and provides accurate responses
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3 className="feature-title">Lightning Fast</h3>
              <p className="feature-description">
                Instant responses powered by advanced AI models
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3 className="feature-title">Secure</h3>
              <p className="feature-description">
                Your data is protected with enterprise-grade security
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🌐</div>
              <h3 className="feature-title">Always Available</h3>
              <p className="feature-description">
                24/7 support without any downtime or breaks
              </p>
            </div>
          </div>

          {/* Stats Section */}
          <div className="stats-section">
            <div className="stat-item">
              <div className="stat-number">99.9%</div>
              <div className="stat-label">Uptime</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">&lt;2s</div>
              <div className="stat-label">Response Time</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">24/7</div>
              <div className="stat-label">Availability</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">100%</div>
              <div className="stat-label">AI Powered</div>
            </div>
          </div>
        </div>
      )}

      {/* Floating chat widget - controlled */}
      <ChatWidget open={open} setOpen={setOpen} />

      {/* Learn More Page */}
      {showLearnMore && (
        <LearnMorePage onClose={() => setShowLearnMore(false)} />
      )}
    </div>
  );
}
