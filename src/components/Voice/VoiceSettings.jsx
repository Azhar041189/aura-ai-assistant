import React, { useState, useEffect } from 'react';
import { getVoices, setVoice, cloneVoice, getServiceStatus } from '../../services/voiceService';
import './VoiceSettings.css';

export default function VoiceSettings() {
    const [voices, setVoices] = useState([]);
    const [selectedVoice, setSelectedVoice] = useState('default');
    const [serviceStatus, setServiceStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showCloneModal, setShowCloneModal] = useState(false);

    // Voice cloning state
    const [audioFile, setAudioFile] = useState(null);
    const [voiceName, setVoiceName] = useState('');
    const [referenceText, setReferenceText] = useState('');
    const [cloning, setCloning] = useState(false);
    const [cloneError, setCloneError] = useState('');

    useEffect(() => {
        loadVoicesAndStatus();
    }, []);

    async function loadVoicesAndStatus() {
        setLoading(true);
        try {
            const [voiceList, status] = await Promise.all([
                getVoices(),
                getServiceStatus()
            ]);
            setVoices(voiceList);
            setServiceStatus(status);
        } catch (err) {
            console.error('Failed to load voice settings:', err);
        } finally {
            setLoading(false);
        }
    }

    function handleVoiceChange(e) {
        const voiceId = e.target.value;
        setSelectedVoice(voiceId);
        setVoice(voiceId);
    }

    async function handleCloneVoice(e) {
        e.preventDefault();

        if (!audioFile || !voiceName || !referenceText) {
            setCloneError('Please fill in all fields');
            return;
        }

        setCloning(true);
        setCloneError('');

        try {
            await cloneVoice(audioFile, voiceName, referenceText);

            // Reload voices
            const voiceList = await getVoices();
            setVoices(voiceList);

            // Reset form
            setAudioFile(null);
            setVoiceName('');
            setReferenceText('');
            setShowCloneModal(false);

            alert('Voice cloned successfully!');
        } catch (err) {
            setCloneError(err.message || 'Failed to clone voice');
        } finally {
            setCloning(false);
        }
    }

    if (loading) {
        return <div className="voice-settings loading">Loading voice settings...</div>;
    }

    return (
        <div className="voice-settings">
            <h3>Voice Settings</h3>

            {/* Service Status */}
            {serviceStatus && (
                <div className="service-status">
                    <h4>TTS Providers</h4>
                    <div className="status-grid">
                        <div className={`status-item ${serviceStatus.f5tts.healthy ? 'healthy' : 'unavailable'}`}>
                            <span className="status-icon">
                                {serviceStatus.f5tts.healthy ? '✓' : '✗'}
                            </span>
                            <div>
                                <strong>F5-TTS</strong>
                                <small>{serviceStatus.f5tts.healthy ? 'Available' : 'Not Available'}</small>
                                {serviceStatus.f5tts.config && (
                                    <small>Device: {serviceStatus.f5tts.config.device}</small>
                                )}
                            </div>
                        </div>

                        <div className={`status-item ${serviceStatus.elevenlabs.enabled ? 'healthy' : 'unavailable'}`}>
                            <span className="status-icon">
                                {serviceStatus.elevenlabs.enabled ? '✓' : '✗'}
                            </span>
                            <div>
                                <strong>ElevenLabs</strong>
                                <small>{serviceStatus.elevenlabs.enabled ? 'Configured' : 'Not Configured'}</small>
                            </div>
                        </div>

                        <div className={`status-item ${serviceStatus.browser.available ? 'healthy' : 'unavailable'}`}>
                            <span className="status-icon">
                                {serviceStatus.browser.available ? '✓' : '✗'}
                            </span>
                            <div>
                                <strong>Browser TTS</strong>
                                <small>Fallback</small>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Voice Selection */}
            <div className="voice-selection">
                <label htmlFor="voice-select">Select Voice:</label>
                <select
                    id="voice-select"
                    value={selectedVoice}
                    onChange={handleVoiceChange}
                    disabled={voices.length === 0}
                >
                    {voices.length === 0 ? (
                        <option>No voices available</option>
                    ) : (
                        voices.map(voice => (
                            <option key={voice.id} value={voice.id}>
                                {voice.name} {voice.type === 'custom' ? '(Custom)' : ''}
                            </option>
                        ))
                    )}
                </select>
            </div>

            {/* Clone Voice Button */}
            {serviceStatus?.f5tts.healthy && (
                <div className="clone-voice-section">
                    <button
                        className="clone-voice-btn"
                        onClick={() => setShowCloneModal(true)}
                    >
                        🎙️ Clone Your Voice
                    </button>
                </div>
            )}

            {/* Clone Voice Modal */}
            {showCloneModal && (
                <div className="modal-overlay" onClick={() => setShowCloneModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <h3>Clone Your Voice</h3>
                        <form onSubmit={handleCloneVoice}>
                            <div className="form-group">
                                <label>Voice Name:</label>
                                <input
                                    type="text"
                                    value={voiceName}
                                    onChange={e => setVoiceName(e.target.value)}
                                    placeholder="My Voice"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Audio Sample (3-10 seconds):</label>
                                <input
                                    type="file"
                                    accept="audio/*"
                                    onChange={e => setAudioFile(e.target.files[0])}
                                    required
                                />
                                <small>Record yourself speaking clearly in a quiet environment</small>
                            </div>

                            <div className="form-group">
                                <label>Reference Text:</label>
                                <textarea
                                    value={referenceText}
                                    onChange={e => setReferenceText(e.target.value)}
                                    placeholder="Type exactly what you said in the audio sample..."
                                    rows="3"
                                    required
                                />
                                <small>Enter the exact text spoken in your audio sample</small>
                            </div>

                            {cloneError && (
                                <div className="error-message">{cloneError}</div>
                            )}

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    onClick={() => setShowCloneModal(false)}
                                    disabled={cloning}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={cloning}
                                >
                                    {cloning ? 'Cloning...' : 'Clone Voice'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Help Text */}
            <div className="help-text">
                <p>
                    {serviceStatus?.f5tts.healthy
                        ? '✓ F5-TTS is active. You can clone your own voice!'
                        : '⚠ F5-TTS service not running. See F5_TTS_SETUP.md for setup instructions.'
                    }
                </p>
            </div>
        </div>
    );
}
