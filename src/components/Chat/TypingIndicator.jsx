import React from 'react';
import './TypingIndicator.css';

const TypingIndicator = () => {
    return (
        <div className="typing-indicator">
            <span className="typing-label">Aura is thinking</span>
            <div className="typing-dots">
                <span className="dot"></span>
                <span className="dot"></span>
                <span className="dot"></span>
            </div>
        </div>
    );
};

export default TypingIndicator;
