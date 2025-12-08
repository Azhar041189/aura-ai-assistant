import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Square, Play, RotateCcw } from 'lucide-react';
import AvatarDisplay from '../Chat/AvatarDisplay';
import { aiService } from '../../services/aiService';
import { speak } from '../../services/voiceService';

const VoiceAgent = () => {
    const [state, setState] = useState('idle'); // idle, listening, processing, speaking
    const [transcript, setTranscript] = useState('');
    const [response, setResponse] = useState('');
    const [error, setError] = useState(null);

    const recognitionRef = useRef(null);
    const audioRef = useRef(null);

    useEffect(() => {
        // Initialize Speech Recognition
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = true;
            recognitionRef.current.lang = 'en-US';

            recognitionRef.current.onstart = () => {
                setState('listening');
                setError(null);
            };

            recognitionRef.current.onresult = (event) => {
                let interimTranscript = '';
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        setTranscript(event.results[i][0].transcript);
                        handleAiResponse(event.results[i][0].transcript);
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                        setTranscript(interimTranscript);
                    }
                }
            };

            recognitionRef.current.onerror = (event) => {
                console.error('Speech recognition error', event.error);
                setError(`Error: ${event.error}`);
                setState('idle');
            };

            recognitionRef.current.onend = () => {
                if (state === 'listening') {
                    // If we stopped listening but didn't get a final result (e.g. silence), go back to idle
                    // But if we are processing, we stay in processing
                    // We'll let handleAiResponse change the state
                }
            };
        } else {
            setError('Speech recognition not supported in this browser.');
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
            stopAudio();
        };
    }, []);

    const stopAudio = () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
        }
        window.speechSynthesis.cancel();
    };

    const startListening = () => {
        stopAudio();
        setTranscript('');
        setResponse('');
        try {
            recognitionRef.current.start();
        } catch (e) {
            console.error(e);
        }
    };

    const stopListening = () => {
        recognitionRef.current.stop();
        setState('idle');
    };

    const handleAiResponse = async (userText) => {
        setState('processing');
        try {
            let fullResponse = '';
            // We'll use a simple history for now, or maybe fetch from context if we want continuity
            // For now, just one-off interaction
            for await (const chunk of aiService.chatStream(userText)) {
                fullResponse += chunk;
                setResponse(fullResponse);
            }

            setState('speaking');
            const audio = await speak(fullResponse);
            if (audio) {
                audioRef.current = audio;
                audio.onended = () => {
                    setState('idle');
                };
            } else {
                // Fallback or if speak returns undefined (e.g. browser TTS handled it but didn't return audio object same way? 
                // actually voiceService returns audio object or undefined if browser TTS)
                // If browser TTS, we don't easily know when it ends without more logic in voiceService
                // But let's assume it works for now.
                // If voiceService uses browser TTS, it doesn't return the audio object in the current implementation?
                // Let's check voiceService again.
                // It returns `undefined` for browser TTS.
                // So we might need to guess or update voiceService.
                // For now, let's just set state to idle after a timeout based on length
                const duration = Math.max(fullResponse.length * 50, 2000);
                setTimeout(() => setState('idle'), duration);
            }
        } catch (err) {
            console.error('AI Error:', err);
            setError('Failed to get response from AI.');
            setState('idle');
        }
    };

    return (
        <div className="voice-agent-container">
            <div className="voice-content">
                <AvatarDisplay isSpeaking={state === 'speaking'} />

                <div className="transcript-area glass-panel">
                    {transcript && (
                        <div className="user-transcript">
                            <span className="label">You:</span> {transcript}
                        </div>
                    )}
                    {response && (
                        <div className="ai-response">
                            <span className="label">Aura:</span> {response}
                        </div>
                    )}
                    {!transcript && !response && (
                        <div className="placeholder-text">
                            Tap the microphone to start talking...
                        </div>
                    )}
                </div>

                {error && <div className="error-message">{error}</div>}

                <div className="controls">
                    {state === 'listening' ? (
                        <button className="control-btn stop" onClick={stopListening}>
                            <Square size={24} />
                        </button>
                    ) : (
                        <button className="control-btn start" onClick={startListening} disabled={state === 'processing' || state === 'speaking'}>
                            <Mic size={24} />
                        </button>
                    )}

                    {state === 'speaking' && (
                        <button className="control-btn stop" onClick={() => { stopAudio(); setState('idle'); }}>
                            <MicOff size={24} />
                        </button>
                    )}
                </div>

                <div className="status-label">
                    {state === 'idle' && 'Ready'}
                    {state === 'listening' && 'Listening...'}
                    {state === 'processing' && 'Thinking...'}
                    {state === 'speaking' && 'Speaking...'}
                </div>
            </div>

            <style>{`
        .voice-agent-container {
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          background: radial-gradient(circle at center, #1e1b4b 0%, #0f1115 100%);
        }

        .voice-content {
          width: 100%;
          max-width: 600px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2rem;
        }

        .transcript-area {
          width: 100%;
          min-height: 150px;
          max-height: 300px;
          overflow-y: auto;
          padding: 1.5rem;
          border-radius: 1rem;
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .user-transcript, .ai-response {
          font-size: 1.1rem;
          line-height: 1.5;
        }

        .label {
          font-weight: bold;
          margin-right: 0.5rem;
          opacity: 0.7;
        }

        .user-transcript .label { color: var(--primary); }
        .ai-response .label { color: var(--accent); }

        .placeholder-text {
          text-align: center;
          color: var(--text-muted);
          font-style: italic;
          margin-top: 2rem;
        }

        .controls {
          display: flex;
          gap: 1.5rem;
          align-items: center;
        }

        .control-btn {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        }

        .control-btn.start {
          background: var(--primary);
          color: white;
        }

        .control-btn.start:hover {
          transform: scale(1.05);
          box-shadow: 0 0 20px var(--primary-glow);
        }

        .control-btn.stop {
          background: #ef4444;
          color: white;
        }

        .control-btn.stop:hover {
          background: #dc2626;
        }
        
        .control-btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
            transform: none;
        }

        .status-label {
            font-size: 1.2rem;
            font-weight: 500;
            color: var(--text-muted);
            min-height: 1.5rem;
        }

        .error-message {
            color: #ef4444;
            background: rgba(239, 68, 68, 0.1);
            padding: 0.5rem 1rem;
            border-radius: 0.5rem;
        }
      `}</style>
        </div>
    );
};

export default VoiceAgent;
