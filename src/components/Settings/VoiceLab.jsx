import React, { useState, useRef } from 'react';
import { Mic, Square, Play, Save, RefreshCw, Activity } from 'lucide-react';

const VoiceLab = ({ onVoiceCreated }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [audioBlob, setAudioBlob] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [clonedVoiceName, setClonedVoiceName] = useState('');

    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            chunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            mediaRecorderRef.current.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                setAudioBlob(blob);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Error accessing microphone:", err);
            alert("Could not access microphone. Please check permissions.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const handleProcessVoice = () => {
        if (!audioBlob) return;
        setIsProcessing(true);

        // Simulate AI processing time
        setTimeout(() => {
            setIsProcessing(false);
            const mockVoice = {
                name: clonedVoiceName || "My Cloned Voice",
                lang: "en-US",
                isCloned: true
            };
            onVoiceCreated(mockVoice);
        }, 3000);
    };

    return (
        <div className="voice-lab">
            <div className="lab-header">
                <Activity className="lab-icon" />
                <h3>Voice Cloning Lab</h3>
            </div>

            <p className="lab-desc">
                Record a 10-second sample of your voice (or anyone's) to create a custom AI voice model.
            </p>

            <div className="recording-area glass-panel">
                {!audioBlob ? (
                    <div className="record-controls">
                        {!isRecording ? (
                            <button className="record-btn" onClick={startRecording}>
                                <Mic size={32} />
                            </button>
                        ) : (
                            <button className="record-btn recording" onClick={stopRecording}>
                                <Square size={32} fill="currentColor" />
                            </button>
                        )}
                        <span className="status-label">
                            {isRecording ? "Recording... Speak clearly" : "Tap to Record"}
                        </span>
                    </div>
                ) : (
                    <div className="preview-controls">
                        <audio src={URL.createObjectURL(audioBlob)} controls className="audio-player" />
                        <button className="btn-icon" onClick={() => setAudioBlob(null)}>
                            <RefreshCw size={18} /> Retake
                        </button>
                    </div>
                )}
            </div>

            {audioBlob && !isProcessing && (
                <div className="process-area">
                    <input
                        type="text"
                        placeholder="Name this voice (e.g. Dad, Mom)"
                        value={clonedVoiceName}
                        onChange={(e) => setClonedVoiceName(e.target.value)}
                        className="voice-name-input"
                    />
                    <button className="btn-primary process-btn" onClick={handleProcessVoice}>
                        <Activity size={18} />
                        Generate AI Voice
                    </button>
                </div>
            )}

            {isProcessing && (
                <div className="processing-state">
                    <div className="loader"></div>
                    <span>Analyzing vocal patterns...</span>
                </div>
            )}

            <style>{`
        .voice-lab {
          padding: 1rem;
          background: rgba(0,0,0,0.2);
          border-radius: var(--radius-md);
          margin-top: 1rem;
        }

        .lab-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 0.5rem;
          color: var(--accent);
        }

        .lab-desc {
          font-size: 0.85rem;
          color: var(--text-muted);
          margin-bottom: 1.5rem;
        }

        .recording-area {
          height: 120px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.5rem;
          background: rgba(0,0,0,0.3);
        }

        .record-btn {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          border: none;
          background: var(--bg-panel);
          color: var(--text-main);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        }

        .record-btn:hover {
          transform: scale(1.05);
          background: var(--primary);
          color: white;
        }

        .record-btn.recording {
          background: #ef4444;
          color: white;
          animation: pulse-red 1.5s infinite;
        }

        .record-controls {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .status-label {
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .audio-player {
          width: 100%;
          height: 32px;
          margin-bottom: 8px;
        }

        .preview-controls {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 80%;
        }

        .process-area {
          display: flex;
          flex-direction: column;
          gap: 12px;
          animation: fadeIn 0.3s;
        }

        .voice-name-input {
          padding: 10px;
          border-radius: var(--radius-md);
          border: 1px solid var(--border);
          background: var(--bg-app);
          color: white;
          outline: none;
        }

        .process-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .processing-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          padding: 1rem;
          color: var(--accent);
        }

        .loader {
          width: 24px;
          height: 24px;
          border: 3px solid rgba(139, 92, 246, 0.3);
          border-top-color: var(--accent);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes pulse-red {
          0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
          70% { box-shadow: 0 0 0 15px rgba(239, 68, 68, 0); }
          100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
};

export default VoiceLab;
