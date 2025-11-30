import { useEffect } from "react";
import "./LearnMorePage.css";

export default function LearnMorePage({ onClose }) {
  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="learn-more-page">
      {/* Header */}
      <header className="learn-more-header">
        <div className="header-content">
          <div className="header-logo">
            <span className="logo-icon">🤖</span>
            <span className="logo-text">AI Support Co-Pilot</span>
          </div>
          <button className="close-page-btn" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="learn-hero">
        <div className="learn-hero-content">
          <div className="hero-badge-learn">
            <span className="badge-icon-learn">✨</span>
            <span>Powered by Advanced AI</span>
          </div>
          <h1 className="learn-hero-title">
            Transform Your Customer Support
            <span className="gradient-text-learn"> with AI</span>
          </h1>
          <p className="learn-hero-description">
            Experience the future of customer service with our intelligent AI-powered support assistant.
            Handle refunds, orders, tickets, and more with unprecedented speed and accuracy.
          </p>
        </div>
        <div className="learn-hero-visual">
          <div className="floating-card-learn card-learn-1">
            <div className="card-icon-learn">💬</div>
            <div className="card-title-learn">Smart Conversations</div>
          </div>
          <div className="floating-card-learn card-learn-2">
            <div className="card-icon-learn">⚡</div>
            <div className="card-title-learn">Instant Responses</div>
          </div>
          <div className="floating-card-learn card-learn-3">
            <div className="card-icon-learn">🎯</div>
            <div className="card-title-learn">Accurate Solutions</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="learn-features">
        <div className="section-header">
          <h2 className="section-title">Why Choose AI Support Co-Pilot?</h2>
          <p className="section-subtitle">Revolutionary features that set us apart</p>
        </div>
        <div className="features-grid-learn">
          <div className="feature-card-learn">
            <div className="feature-icon-learn">🧠</div>
            <h3 className="feature-title-learn">Intelligent Understanding</h3>
            <p className="feature-description-learn">
              Our AI understands context, intent, and customer sentiment to provide
              accurate and relevant responses every time.
            </p>
          </div>
          <div className="feature-card-learn">
            <div className="feature-icon-learn">⚡</div>
            <h3 className="feature-title-learn">Lightning Fast</h3>
            <p className="feature-description-learn">
              Get responses in under 2 seconds. Our multi-provider AI system ensures
              you're never left waiting.
            </p>
          </div>
          <div className="feature-card-learn">
            <div className="feature-icon-learn">🔒</div>
            <h3 className="feature-title-learn">Enterprise Security</h3>
            <p className="feature-description-learn">
              Your data is protected with bank-level encryption and compliance with
              industry security standards.
            </p>
          </div>
          <div className="feature-card-learn">
            <div className="feature-icon-learn">🌐</div>
            <h3 className="feature-title-learn">24/7 Availability</h3>
            <p className="feature-description-learn">
              Never miss a customer inquiry. Our AI assistant is always online,
              ready to help at any time of day.
            </p>
          </div>
          <div className="feature-card-learn">
            <div className="feature-icon-learn">🎨</div>
            <h3 className="feature-title-learn">Customizable</h3>
            <p className="feature-description-learn">
              Tailor the assistant to match your brand voice and handle your
              specific business needs.
            </p>
          </div>
          <div className="feature-card-learn">
            <div className="feature-icon-learn">📊</div>
            <h3 className="feature-title-learn">Analytics & Insights</h3>
            <p className="feature-description-learn">
              Track performance, understand customer needs, and gain valuable
              insights into your support operations.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="learn-how-it-works">
        <div className="section-header">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">Simple, powerful, and effective</p>
        </div>
        <div className="steps-container">
          <div className="step-item">
            <div className="step-number">1</div>
            <div className="step-content">
              <h3 className="step-title">Customer Reaches Out</h3>
              <p className="step-description">
                A customer sends a message through your support channel
              </p>
            </div>
          </div>
          <div className="step-item">
            <div className="step-number">2</div>
            <div className="step-content">
              <h3 className="step-title">AI Analyzes Request</h3>
              <p className="step-description">
                Our AI understands the intent, extracts entities, and determines
                the best course of action
              </p>
            </div>
          </div>
          <div className="step-item">
            <div className="step-number">3</div>
            <div className="step-content">
              <h3 className="step-title">Smart Action Execution</h3>
              <p className="step-description">
                The AI can check orders, create tickets, process refunds, and
                perform various support tasks automatically
              </p>
            </div>
          </div>
          <div className="step-item">
            <div className="step-number">4</div>
            <div className="step-content">
              <h3 className="step-title">Instant Response</h3>
              <p className="step-description">
                Customer receives a clear, helpful response with all the
                information they need
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section className="learn-capabilities">
        <div className="section-header">
          <h2 className="section-title">What Can Our AI Do?</h2>
          <p className="section-subtitle">Comprehensive support capabilities</p>
        </div>
        <div className="capabilities-grid">
          <div className="capability-item">
            <div className="capability-icon">📦</div>
            <h4 className="capability-title">Order Management</h4>
            <p className="capability-description">
              Check order status, track shipments, update orders, and handle
              order-related inquiries
            </p>
          </div>
          <div className="capability-item">
            <div className="capability-icon">🎫</div>
            <h4 className="capability-title">Ticket Creation</h4>
            <p className="capability-description">
              Automatically create support tickets, assign priorities, and
              track ticket status
            </p>
          </div>
          <div className="capability-item">
            <div className="capability-icon">💰</div>
            <h4 className="capability-title">Refund Processing</h4>
            <p className="capability-description">
              Handle refund requests, process returns, and manage payment
              inquiries efficiently
            </p>
          </div>
          <div className="capability-item">
            <div className="capability-icon">👤</div>
            <h4 className="capability-title">Customer Lookup</h4>
            <p className="capability-description">
              Quickly find customer information, order history, and support
              interactions
            </p>
          </div>
          <div className="capability-item">
            <div className="capability-icon">💡</div>
            <h4 className="capability-title">Smart Recommendations</h4>
            <p className="capability-description">
              Provide next best actions and personalized recommendations based
              on customer context
            </p>
          </div>
          <div className="capability-item">
            <div className="capability-icon">🔍</div>
            <h4 className="capability-title">Knowledge Base Search</h4>
            <p className="capability-description">
              Search through your knowledge base to provide accurate answers
              to customer questions
            </p>
          </div>
        </div>
      </section>

      {/* Technology Section */}
      <section className="learn-technology">
        <div className="section-header">
          <h2 className="section-title">Powered by Advanced AI</h2>
          <p className="section-subtitle">Multiple AI providers for reliability and speed</p>
        </div>
        <div className="tech-grid">
          <div className="tech-item">
            <div className="tech-logo">🤖</div>
            <h4 className="tech-name">Gemini AI</h4>
            <p className="tech-description">Google's advanced language model</p>
          </div>
          <div className="tech-item">
            <div className="tech-logo">⚡</div>
            <h4 className="tech-name">OpenAI GPT</h4>
            <p className="tech-description">Industry-leading AI capabilities</p>
          </div>
          <div className="tech-item">
            <div className="tech-logo">🚀</div>
            <h4 className="tech-name">Groq</h4>
            <p className="tech-description">Ultra-fast inference engine</p>
          </div>
          <div className="tech-item">
            <div className="tech-logo">💎</div>
            <h4 className="tech-name">DeepSeek</h4>
            <p className="tech-description">Cost-effective AI solutions</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="learn-cta">
        <div className="cta-content">
          <h2 className="cta-title">Ready to Transform Your Support?</h2>
          <p className="cta-description">
            Start using AI Support Co-Pilot today and see the difference
            intelligent automation can make.
          </p>
          <button className="cta-button" onClick={onClose}>
            <span>Start Chatting Now</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </div>
      </section>
    </div>
  );
}

