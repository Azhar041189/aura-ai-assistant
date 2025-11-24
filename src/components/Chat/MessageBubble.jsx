import React from 'react';
import { Bot, User } from 'lucide-react';

const MessageBubble = ({ message }) => {
    const isAi = message.sender === 'ai';

    return (
        <div className={`message-container ${isAi ? 'ai' : 'user'}`}>
            <div className="avatar flex-center">
                {isAi ? <Bot size={18} /> : <User size={18} />}
            </div>
            <div className="message-content glass-panel">
                <p>{message.text}</p>
                <span className="timestamp">{message.time}</span>
            </div>

            <style>{`
        .message-container {
          display: flex;
          gap: 12px;
          margin-bottom: 1.5rem;
          max-width: 80%;
          animation: fadeIn 0.3s ease-out;
        }

        .message-container.user {
          margin-left: auto;
          flex-direction: row-reverse;
        }

        .avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          flex-shrink: 0;
          background: ${isAi ? 'var(--primary)' : 'var(--bg-panel)'};
          color: ${isAi ? 'white' : 'var(--text-muted)'};
          border: 1px solid var(--border);
        }

        .message-content {
          padding: 12px 16px;
          border-radius: var(--radius-md);
          border-top-left-radius: ${isAi ? '2px' : 'var(--radius-md)'};
          border-top-right-radius: ${isAi ? 'var(--radius-md)' : '2px'};
          background: ${isAi ? 'var(--bg-panel)' : 'linear-gradient(135deg, var(--primary), var(--accent))'};
          color: ${isAi ? 'var(--text-main)' : 'white'};
          border: ${isAi ? '1px solid var(--border)' : 'none'};
        }

        .timestamp {
          display: block;
          font-size: 0.7rem;
          margin-top: 4px;
          opacity: 0.6;
          text-align: right;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        </div>
    );
};

export default MessageBubble;
