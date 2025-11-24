import React, { useState, useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import AvatarDisplay from './AvatarDisplay';
import SettingsModal from '../SettingsModal';
import { Sparkles, Settings, Video } from 'lucide-react';

const ChatWindow = () => {
    const [messages, setMessages] = useState([
        { id: 1, text: "Hello! I'm Aura. How can I help you organize your day?", sender: 'ai', time: '10:00 AM' }
    ]);
    const [showAvatar, setShowAvatar] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [customAvatar, setCustomAvatar] = useState(null);
    const [selectedVoiceName, setSelectedVoiceName] = useState(null);

    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const speakText = (text) => {
        if (!window.speechSynthesis) return;

        // Cancel any current speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);

        // Select voice if configured
        if (selectedVoiceName) {
            const voices = window.speechSynthesis.getVoices();
            const voice = voices.find(v => v.name === selectedVoiceName);
            if (voice) utterance.voice = voice;
        }

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
    };

    const handleSend = (text) => {
        const newMessage = {
            id: Date.now(),
            text,
            sender: 'user',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, newMessage]);

        // Mock AI Response with "Human-like" delay and logic
        setTimeout(() => {
            const responses = [
                "I've noted that down for you.",
                "That sounds like a great plan! I've updated your schedule.",
                "Is there anything else you'd like me to handle?",
                "I'm on it. Consider it done!",
                "Got it. I've saved that to my memory."
            ];
            const randomResponse = responses[Math.floor(Math.random() * responses.length)];

            const aiResponse = {
                id: Date.now() + 1,
                text: randomResponse,
                sender: 'ai',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, aiResponse]);

            // Speak the response
            speakText(randomResponse);
        }, 1500);
    };

    const handleSettingsSave = (settings) => {
        if (settings.avatar) setCustomAvatar(settings.avatar);
        if (settings.voice) setSelectedVoiceName(settings.voice);
    };

    return (
        <div className="chat-window">
            <header className="chat-header glass-panel">
                <div className="header-info">
                    <h2>Personal Assistant</h2>
                    <span className="status-indicator">
                        <span className="dot"></span> Online
                    </span>
                </div>
                <div className="header-actions">
                    <div className="memory-badge" title="Long-term Memory Active">
                        <Sparkles size={14} className="memory-icon" />
                        <span>Memory On</span>
                    </div>
                    <button
                        className={`btn-icon ${showAvatar ? 'active' : ''}`}
                        onClick={() => setShowAvatar(!showAvatar)}
                        title="Toggle Video Avatar"
                    >
                        <Video size={20} color={showAvatar ? 'var(--primary)' : 'currentColor'} />
                    </button>
                    <button className="btn-icon" onClick={() => setShowSettings(true)}>
                        <Settings size={20} />
                    </button>
                </div>
            </header>

            <div className="content-area">
                {showAvatar && (
                    <div className="avatar-section">
                        <AvatarDisplay isSpeaking={isSpeaking} customImage={customAvatar} />
                    </div>
                )}

                <div className="messages-area">
                    {messages.map(msg => (
                        <MessageBubble key={msg.id} message={msg} />
                    ))}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            <ChatInput onSend={handleSend} />

            <SettingsModal
                isOpen={showSettings}
                onClose={() => setShowSettings(false)}
                onSave={handleSettingsSave}
            />

            <style>{`
        .chat-window {
          height: 100%;
          display: flex;
          flex-direction: column;
          position: relative;
        }

        .chat-header {
          padding: 1.5rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--border);
          background: rgba(15, 17, 21, 0.8);
          z-index: 5;
        }

        .header-info h2 {
          font-size: 1.25rem;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .status-indicator {
          font-size: 0.85rem;
          color: var(--text-muted);
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .dot {
          width: 8px;
          height: 8px;
          background-color: #10b981;
          border-radius: 50%;
          box-shadow: 0 0 8px rgba(16, 185, 129, 0.4);
        }
        
        .header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .memory-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: rgba(99, 102, 241, 0.1);
          border: 1px solid rgba(99, 102, 241, 0.3);
          border-radius: 20px;
          font-size: 0.75rem;
          color: var(--primary);
          margin-right: 12px;
        }

        .memory-icon {
          animation: pulse-slow 3s infinite;
        }

        .content-area {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .avatar-section {
          padding: 1rem 2rem 0 2rem;
          animation: slideDown 0.3s ease-out;
        }

        .messages-area {
          flex: 1;
          overflow-y: auto;
          padding: 2rem;
          padding-bottom: 1rem;
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes pulse-slow {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
      `}</style>
        </div>
    );
};

export default ChatWindow;
