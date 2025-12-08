/**
 * Voice Service with F5-TTS Integration
 *
 * Supports multiple TTS providers with intelligent fallback:
 * 1. F5-TTS (local voice cloning service)
 * 2. ElevenLabs (cloud-based premium TTS)
 * 3. Browser TTS (built-in fallback)
 *
 * Configuration via environment variables:
 *   VITE_USE_F5_TTS - Enable F5-TTS
 *   VITE_VOICE_SERVICE_URL - F5-TTS backend URL
 *   VITE_VOICE_FALLBACK_TO_BROWSER - Enable browser TTS fallback
 *   VITE_ELEVENLABS_API_KEY - ElevenLabs API key
 *   VITE_ELEVENLABS_DEFAULT_VOICE_ID - ElevenLabs voice ID
 */

// Configuration
const useF5TTS = import.meta.env.VITE_USE_F5_TTS === 'true';
const voiceServiceUrl = import.meta.env.VITE_VOICE_SERVICE_URL || 'http://localhost:5001';
const fallbackToBrowser = import.meta.env.VITE_VOICE_FALLBACK_TO_BROWSER !== 'false';
const elevenLabsApiKey = import.meta.env.VITE_ELEVENLABS_API_KEY;
const elevenLabsVoiceId = import.meta.env.VITE_ELEVENLABS_DEFAULT_VOICE_ID || 'EXAVITQu4vr4xnSDxMaL';

// State
let currentVoiceId = 'default';
let availableVoices = [];
let f5ttsHealthy = false;

/**
 * Check if F5-TTS service is available
 */
async function checkF5TTSHealth() {
    if (!useF5TTS) return false;

    try {
        const response = await fetch(`${voiceServiceUrl}/health`, {
            method: 'GET',
            signal: AbortSignal.timeout(2000) // 2 second timeout
        });
        f5ttsHealthy = response.ok;
        return f5ttsHealthy;
    } catch (err) {
        console.warn('F5-TTS service not available:', err.message);
        f5ttsHealthy = false;
        return false;
    }
}

/**
 * Fetch available voices from F5-TTS service
 */
export async function getVoices() {
    if (!useF5TTS || !f5ttsHealthy) {
        return [];
    }

    try {
        const response = await fetch(`${voiceServiceUrl}/voices`);
        if (!response.ok) throw new Error('Failed to fetch voices');

        const data = await response.json();
        availableVoices = data.voices || [];
        return availableVoices;
    } catch (err) {
        console.error('Error fetching voices:', err);
        return [];
    }
}

/**
 * Set the current voice for synthesis
 */
export function setVoice(voiceId) {
    currentVoiceId = voiceId;
    console.log(`Voice set to: ${voiceId}`);
}

/**
 * Synthesize speech using F5-TTS
 */
async function speakWithF5TTS(text, voiceId = currentVoiceId) {
    try {
        const response = await fetch(`${voiceServiceUrl}/synthesize`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                text,
                voice_id: voiceId
            })
        });

        if (!response.ok) {
            throw new Error(`F5-TTS synthesis failed: ${response.status}`);
        }

        // Get audio blob and play
        const blob = await response.blob();
        const audioUrl = URL.createObjectURL(blob);
        const audio = new Audio(audioUrl);

        // Clean up blob URL after playback
        audio.addEventListener('ended', () => {
            URL.revokeObjectURL(audioUrl);
        });

        await audio.play();
        return audio;
    } catch (err) {
        console.error('F5-TTS synthesis error:', err);
        throw err;
    }
}

/**
 * Synthesize speech using ElevenLabs
 */
async function speakWithElevenLabs(text) {
    if (!elevenLabsApiKey) {
        throw new Error('ElevenLabs API key not set');
    }

    const url = `https://api.elevenlabs.io/v1/text-to-speech/${elevenLabsVoiceId}/stream?optimize_streaming_latency=1`;
    const payload = {
        text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
        },
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'xi-api-key': elevenLabsApiKey,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            throw new Error(`ElevenLabs request failed: ${response.status}`);
        }

        const blob = await response.blob();
        const audioUrl = URL.createObjectURL(blob);
        const audio = new Audio(audioUrl);

        audio.addEventListener('ended', () => {
            URL.revokeObjectURL(audioUrl);
        });

        await audio.play();
        return audio;
    } catch (err) {
        console.error('ElevenLabs TTS error:', err);
        throw err;
    }
}

/**
 * Synthesize speech using browser TTS
 */
function speakWithBrowser(text) {
    return new Promise((resolve, reject) => {
        try {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.onend = () => resolve();
            utterance.onerror = (err) => reject(err);
            window.speechSynthesis.speak(utterance);
        } catch (err) {
            reject(err);
        }
    });
}

/**
 * Main speak function with intelligent fallback
 * Tries providers in order: F5-TTS -> ElevenLabs -> Browser TTS
 */
export async function speak(text) {
    if (!text || text.trim().length === 0) {
        console.warn('No text provided for speech synthesis');
        return;
    }

    // Try F5-TTS first if enabled
    if (useF5TTS) {
        // Check health on first use
        if (!f5ttsHealthy) {
            await checkF5TTSHealth();
        }

        if (f5ttsHealthy) {
            try {
                console.log('Using F5-TTS for synthesis');
                return await speakWithF5TTS(text);
            } catch (err) {
                console.warn('F5-TTS failed, trying fallback');
                f5ttsHealthy = false; // Mark as unhealthy
            }
        }
    }

    // Try ElevenLabs if API key is available
    if (elevenLabsApiKey) {
        try {
            console.log('Using ElevenLabs for synthesis');
            return await speakWithElevenLabs(text);
        } catch (err) {
            console.warn('ElevenLabs failed, trying fallback');
        }
    }

    // Fallback to browser TTS
    if (fallbackToBrowser) {
        console.log('Using browser TTS for synthesis');
        return await speakWithBrowser(text);
    }

    console.error('No TTS provider available');
}

/**
 * Upload voice samples to create a custom voice
 */
export async function cloneVoice(audioFile, voiceName, referenceText) {
    if (!useF5TTS || !f5ttsHealthy) {
        throw new Error('F5-TTS service not available');
    }

    const formData = new FormData();
    formData.append('audio', audioFile);
    formData.append('name', voiceName);
    formData.append('text', referenceText);

    try {
        const response = await fetch(`${voiceServiceUrl}/clone-voice`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error(`Voice cloning failed: ${response.status}`);
        }

        const result = await response.json();

        // Refresh available voices
        await getVoices();

        return result;
    } catch (err) {
        console.error('Voice cloning error:', err);
        throw err;
    }
}

/**
 * Get service status and configuration
 */
export async function getServiceStatus() {
    const status = {
        f5tts: {
            enabled: useF5TTS,
            healthy: f5ttsHealthy,
            url: voiceServiceUrl
        },
        elevenlabs: {
            enabled: !!elevenLabsApiKey,
            voiceId: elevenLabsVoiceId
        },
        browser: {
            enabled: fallbackToBrowser,
            available: 'speechSynthesis' in window
        }
    };

    // Try to get F5-TTS config if available
    if (useF5TTS && f5ttsHealthy) {
        try {
            const response = await fetch(`${voiceServiceUrl}/config`);
            if (response.ok) {
                status.f5tts.config = await response.json();
            }
        } catch (err) {
            console.warn('Could not fetch F5-TTS config:', err);
        }
    }

    return status;
}

// Initialize on load
if (useF5TTS) {
    checkF5TTSHealth().then(healthy => {
        if (healthy) {
            console.log('✓ F5-TTS service is available');
            getVoices();
        } else {
            console.warn('⚠ F5-TTS service is not available, will use fallback');
        }
    });
}
