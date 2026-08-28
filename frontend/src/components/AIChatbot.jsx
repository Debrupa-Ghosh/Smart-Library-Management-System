import { API_BASE_URL } from '../config';
import React, { useState } from 'react';
import { MessageCircle, X, Send, Loader } from 'lucide-react';
import axios from 'axios';

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hello! I'm your BookSphere Assistant. How can I help you today?", isBot: true }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { text: input, isBot: false };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE_URL}/api/chat`, { message: input });
      setMessages(prev => [...prev, { text: res.data.response, isBot: true }]);
    } catch (err) {
      setMessages(prev => [...prev, { text: "Sorry, I'm unavailable right now.", isBot: true }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatbot-wrapper">
      {!isOpen ? (
        <button className="chat-toggle btn-primary" onClick={() => setIsOpen(true)}>
          <MessageCircle size={24} />
        </button>
      ) : (
        <div className="chat-window glass">
          <div className="chat-header">
            <h3>BookSphere AI</h3>
            <X size={20} className="close-chat" onClick={() => setIsOpen(false)} />
          </div>
          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`msg-bubble ${m.isBot ? 'bot' : 'user'}`}>
                {m.text}
              </div>
            ))}
            {loading && <div className="msg-bubble bot"><Loader className="spin" size={16} /></div>}
          </div>
          <div className="chat-input">
            <input
              placeholder="Ask me anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            />
            <button onClick={handleSend}><Send size={18} /></button>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{
        __html: `
        .chatbot-wrapper {
          position: fixed;
          bottom: 30px;
          right: 30px;
          z-index: 1000;
        }
        .chat-toggle {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 10px 25px rgba(0,0,0,0.3);
          border: none;
          cursor: pointer;
        }
        .chat-window {
          width: 350px;
          height: 500px;
          display: flex;
          flex-direction: column;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 15px 35px rgba(0,0,0,0.4);
        }
        .chat-header {
          padding: 1.25rem;
          background: var(--accent-blue);
          color: white;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .close-chat { cursor: pointer; }
        .chat-messages {
          flex: 1;
          padding: 1rem;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .msg-bubble {
          max-width: 80%;
          padding: 10px 15px;
          border-radius: 15px;
          font-size: 0.9rem;
          line-height: 1.4;
        }
        .msg-bubble.bot {
          align-self: flex-start;
          background: rgba(255,255,255,0.1);
          color: var(--text-light);
          border-bottom-left-radius: 2px;
        }
        .msg-bubble.user {
          align-self: flex-end;
          background: var(--accent-blue);
          color: white;
          border-bottom-right-radius: 2px;
        }
        .chat-input {
          padding: 1rem;
          display: flex;
          gap: 10px;
          border-top: 1px solid rgba(24, 21, 21, 0.1);
        }
        .chat-input input {
          flex: 1;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 8px;
          padding: 8px 12px;
          color: white;
          outline: none;
        }
        .chat-input button {
          background: var(--accent-blue);
          border: none;
          color: white;
          padding: 8px;
          border-radius: 8px;
          cursor: pointer;
        }
      `}} />
    </div>
  );
};

export default AIChatbot;
