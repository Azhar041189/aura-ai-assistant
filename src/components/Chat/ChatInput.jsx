import React, { useState } from 'react';
import { Send, Mic, Paperclip, Sparkles } from 'lucide-react';

const ChatInput = ({ onSend }) => {
    const [text, setText] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (text.trim()) {
            onSend(text);
            setText('');
        }
    };

    return (
        <form className="chat-input-container glass-panel" onSubmit={handleSubmit}>
            <button type="button" className="btn-icon">
                <Paperclip size={20} />
            </button>

            <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Ask anything or assign a task..."
                className="chat-input"
            />

            <div className="actions">
                <button type="button" className="btn-icon">
                    <Mic size={20} />
                </button>
                <button type="submit" className="btn-primary send-btn" disabled={!text.trim()}>
                    <Send size={18} />
                </button>
            </div>

            <style>{`
        .chat-input-container {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 16px;
          border-radius: var(--radius-lg);
          margin: 0 2rem 2rem 2rem;
          background: var(--bg-panel);
        }

        .chat-input {
          flex: 1;
          background: transparent;
          border: none;
          color: var(--text-main);
          font-size: 1rem;
          padding: 8px;
          outline: none;
          font-family: var(--font-main);
        }

        .chat-input::placeholder {
          color: var(--text-muted);
        }

        .actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .send-btn {
          padding: 8px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .send-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          background: var(--border);
        }
      `}</style>
        </form>
    );
};

export default ChatInput;
