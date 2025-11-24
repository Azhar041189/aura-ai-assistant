import React, { useState, useEffect } from 'react';
import { Video, Image as ImageIcon, Upload } from 'lucide-react';

const AvatarDisplay = ({ isSpeaking, customImage }) => {
    const [viseme, setViseme] = useState('neutral');

    useEffect(() => {
        let interval;
        if (isSpeaking) {
            interval = setInterval(() => {
                const shapes = ['open-small', 'open-wide', 'spread', 'round', 'neutral'];
                const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
                setViseme(randomShape);
            }, 150); // Change shape every 150ms for speech simulation
        } else {
            setViseme('neutral');
        }
        return () => clearInterval(interval);
    }, [isSpeaking]);

    return (
        <div className="avatar-display-container glass-panel">
            <div className={`avatar-circle ${isSpeaking ? 'speaking' : ''}`}>
                {customImage ? (
                    <div className="custom-avatar-wrapper">
                        <img src={customImage} alt="AI Avatar" className="avatar-image" />
                        {/* Overlay mouth for custom avatar if needed, or just pulse */}
                        <div className={`speaking-overlay ${isSpeaking ? 'active' : ''}`} />
                    </div>
                ) : (
                    <div className="default-avatar">
                        <div className="eye left"></div>
                        <div className="eye right"></div>
                        <div className={`mouth ${viseme}`}></div>
                    </div>
                )}
            </div>

            <div className="status-text">
                {isSpeaking ? "Aura is speaking..." : "Aura is listening..."}
            </div>

            <style>{`
        .avatar-display-container {
          width: 100%;
          height: 300px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          margin-bottom: 1rem;
          position: relative;
          overflow: hidden;
          background: radial-gradient(circle at center, #2a2d3d, #181b21);
        }

        .avatar-circle {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          background: #6366f1;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 20px rgba(99, 102, 241, 0.5);
          transition: all 0.3s ease;
        }

        .avatar-circle.speaking {
          box-shadow: 0 0 40px rgba(99, 102, 241, 0.8);
        }

        .custom-avatar-wrapper {
          width: 100%;
          height: 100%;
          position: relative;
          border-radius: 50%;
          overflow: hidden;
        }

        .avatar-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .speaking-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: radial-gradient(circle, transparent 40%, rgba(99, 102, 241, 0.4));
          opacity: 0;
          transition: opacity 0.2s;
        }

        .speaking-overlay.active {
          opacity: 1;
          animation: pulse-overlay 0.5s infinite alternate;
        }

        .default-avatar {
          width: 100%;
          height: 100%;
          position: relative;
        }

        .eye {
          position: absolute;
          top: 40%;
          width: 12px;
          height: 12px;
          background: white;
          border-radius: 50%;
          animation: blink 4s infinite;
        }

        .eye.left { left: 30%; }
        .eye.right { right: 30%; }

        .mouth {
          position: absolute;
          bottom: 30%;
          left: 50%;
          transform: translateX(-50%);
          background: white;
          transition: all 0.1s ease;
        }

        /* Viseme Shapes */
        .mouth.neutral {
          width: 40px;
          height: 4px;
          border-radius: 2px;
        }

        .mouth.open-small {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          bottom: 25%;
        }

        .mouth.open-wide {
          width: 30px;
          height: 25px;
          border-radius: 15px;
          bottom: 25%;
        }

        .mouth.spread {
          width: 50px;
          height: 6px;
          border-radius: 3px;
        }

        .mouth.round {
          width: 15px;
          height: 15px;
          border-radius: 50%;
        }

        .status-text {
          margin-top: 1.5rem;
          font-size: 0.9rem;
          color: var(--text-muted);
          font-weight: 500;
        }

        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }

        @keyframes blink {
          0%, 96%, 100% { transform: scaleY(1); }
          98% { transform: scaleY(0.1); }
        }
        
        @keyframes pulse-overlay {
          from { opacity: 0.3; }
          to { opacity: 0.7; }
        }
      `}</style>
        </div>
    );
};

export default AvatarDisplay;
