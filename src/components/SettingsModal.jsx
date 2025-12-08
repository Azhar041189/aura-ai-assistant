import React, { useState, useEffect } from 'react';
import { X, Upload, Mic, Image as ImageIcon, Moon, Sun } from 'lucide-react';
import VoiceSettings from './Voice/VoiceSettings';

const SettingsModal = ({ isOpen, onClose, onSave }) => {
    const [avatar, setAvatar] = useState(null);
    const [selectedVoice, setSelectedVoice] = useState('');
    const [voices, setVoices] = useState([]);
    const [customVoices, setCustomVoices] = useState([]);
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
    const [activeTab, setActiveTab] = useState('general'); // 'general' or 'voice'

    useEffect(() => {
        const loadVoices = () => {
            const availableVoices = window.speechSynthesis.getVoices();
            setVoices(availableVoices);
            if (availableVoices.length > 0 && !selectedVoice) {
                setSelectedVoice(availableVoices[0].name);
            }
        };

        loadVoices();
        window.speechSynthesis.onvoiceschanged = loadVoices;
    }, []);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatar(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleVoiceCreated = (newVoice) => {
        setCustomVoices([...customVoices, newVoice]);
        setSelectedVoice(newVoice.name);
    };

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
    };

    const handleSave = () => {
        onSave({ avatar, voice: selectedVoice });
        onClose();
    };

    // Handle Escape key to close modal
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };
        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={(e) => e.target.className === 'modal-overlay' && onClose()}>
            <div className="modal glass-panel">
                <div className="modal-header">
                    <h3>Customize Aura</h3>
                    <button onClick={onClose} className="btn-icon"><X size={20} /></button>
                </div>

                {/* Tab Navigation */}
                <div className="tabs">
                    <button
                        className={`tab ${activeTab === 'general' ? 'active' : ''}`}
                        onClick={() => setActiveTab('general')}
                    >
                        General
                    </button>
                    <button
                        className={`tab ${activeTab === 'voice' ? 'active' : ''}`}
                        onClick={() => setActiveTab('voice')}
                    >
                        Voice (F5-TTS)
                    </button>
                </div>

                <div className="modal-content">
                    {activeTab === 'general' ? (
                        <>
                            <div className="setting-group">
                                <label>Theme</label>
                                <button onClick={toggleTheme} className="theme-toggle-btn">
                                    {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                                    <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
                                </button>
                            </div>

                            <div className="setting-group">
                                <label>AI Avatar Image</label>
                                <div className="avatar-upload">
                                    <div className="current-avatar">
                                        {avatar ? <img src={avatar} alt="Preview" /> : <div className="placeholder">?</div>}
                                    </div>
                                    <label className="upload-btn btn-primary">
                                        <Upload size={16} style={{ marginRight: 8 }} />
                                        Upload Image
                                        <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
                                    </label>
                                </div>
                            </div>
                        </>
                    ) : (
                        <VoiceSettings />
                    )}
                </div>

                <div className="modal-footer">
                    <button onClick={handleSave} className="btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                        Save Changes
                    </button>
                </div>
            </div>

            <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
        }

        .modal {
          width: 450px;
          max-height: 90vh;
          overflow-y: auto;
          background: var(--bg-panel);
          border-radius: var(--radius-lg);
          padding: 1.5rem;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .setting-group {
          margin-bottom: 1.5rem;
        }

        .setting-group label {
          display: block;
          margin-bottom: 0.5rem;
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        .avatar-upload {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .current-avatar {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: var(--bg-app);
          border: 1px solid var(--border);
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .current-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .voice-select {
          width: 100%;
          padding: 0.75rem;
          background: var(--bg-app);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          color: var(--text-main);
          outline: none;
        }

        .voice-select:focus {
          border-color: var(--primary);
        }

        .theme-toggle-btn {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0.75rem 1rem;
          background: var(--bg-app);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          color: var(--text-main);
          cursor: pointer;
          transition: all 0.2s;
        }

        .theme-toggle-btn:hover {
          border-color: var(--primary);
          background: var(--glass-bg);
        }

        .tabs {
          display: flex;
          gap: 8px;
          margin-bottom: 1.5rem;
          border-bottom: 2px solid var(--border);
        }

        .tab {
          padding: 0.75rem 1.5rem;
          background: transparent;
          border: none;
          border-bottom: 2px solid transparent;
          color: var(--text-muted);
          cursor: pointer;
          transition: all 0.2s;
          font-size: 0.9rem;
          font-weight: 500;
          margin-bottom: -2px;
        }

        .tab:hover {
          color: var(--text-main);
        }

        .tab.active {
          color: var(--primary);
          border-bottom-color: var(--primary);
        }
      `}</style>
        </div>
    );
};

export default SettingsModal;
