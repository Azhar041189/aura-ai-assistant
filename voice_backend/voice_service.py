"""
Simplified F5-TTS Voice Service for Python 3.14
Flask backend for text-to-speech synthesis
"""
import os
import sys
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from pathlib import Path
import logging
from datetime import datetime

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Configuration
class Config:
    def __init__(self):
        self.output_dir = Path(__file__).parent / "outputs"
        self.output_dir.mkdir(exist_ok=True)
        self.f5tts_available = False
        
        # Try to import torch
        try:
            import torch
            self.device = "cuda" if torch.cuda.is_available() else "cpu"
            logger.info(f"PyTorch available - Using device: {self.device}")
            if self.device == "cuda":
                logger.info(f"GPU: {torch.cuda.get_device_name(0)}")
        except ImportError:
            logger.warning("PyTorch not installed yet")
            self.device = "cpu"
        
        # Try to import F5-TTS
        try:
            # This will be available after full setup
            self.f5tts_available = False
            logger.info("F5-TTS not yet configured (this is normal during initial setup)")
        except Exception as e:
            logger.info(f"F5-TTS will be configured later: {e}")

config = Config()

# Pre-trained voice configurations
PRETRAINED_VOICES = {
    "default": {
        "name": "Default Voice",
        "description": "Standard voice (browser TTS fallback)",
    },
    "female_1": {
        "name": "Female Voice 1",
        "description": "Clear female voice",
    },
    "male_1": {
        "name": "Male Voice 1", 
        "description": "Deep male voice",
    }
}

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "device": config.device,
        "f5tts_available": config.f5tts_available,
        "message": "Service running - F5-TTS setup in progress" if not config.f5tts_available else "F5-TTS ready",
        "timestamp": datetime.now().isoformat()
    })

@app.route('/voices', methods=['GET'])
def list_voices():
    """List available voices"""
    voices = []
    
    # Add pre-trained voices
    for voice_id, voice_info in PRETRAINED_VOICES.items():
        voices.append({
            "id": voice_id,
            "name": voice_info["name"],
            "description": voice_info["description"],
            "type": "pretrained"
        })
    
    # Add custom voices from uploads directory
    custom_voices_dir = config.output_dir / "custom_voices"
    if custom_voices_dir.exists():
        for voice_dir in custom_voices_dir.iterdir():
            if voice_dir.is_dir():
                voices.append({
                    "id": f"custom_{voice_dir.name}",
                    "name": voice_dir.name,
                    "description": "Custom cloned voice",
                    "type": "custom"
                })
    
    return jsonify({"voices": voices})

@app.route('/synthesize', methods=['POST'])
def synthesize():
    """Synthesize speech from text"""
    try:
        data = request.json
        text = data.get('text', '')
        voice_id = data.get('voice_id', 'default')
        
        if not text:
            return jsonify({"error": "No text provided"}), 400
        
        logger.info(f"Synthesis request: '{text[:50]}...' with voice: {voice_id}")
        
        if not config.f5tts_available:
            return jsonify({
                "error": "F5-TTS not fully configured yet. Please complete setup.",
                "message": "The service is running but F5-TTS model is not loaded. Your app will use browser TTS as fallback."
            }), 503
        
        # F5-TTS synthesis will be implemented here after full setup
        return jsonify({"error": "F5-TTS synthesis not yet implemented"}), 501
            
    except Exception as e:
        logger.error(f"Request error: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/clone-voice', methods=['POST'])
def clone_voice():
    """Clone a voice from uploaded samples"""
    try:
        if 'audio' not in request.files:
            return jsonify({"error": "No audio file provided"}), 400
        
        audio_file = request.files['audio']
        voice_name = request.form.get('name', 'custom_voice')
        reference_text = request.form.get('text', '')
        
        # Create custom voice directory
        custom_voices_dir = config.output_dir / "custom_voices" / voice_name
        custom_voices_dir.mkdir(parents=True, exist_ok=True)
        
        # Save audio file
        audio_path = custom_voices_dir / "reference.wav"
        audio_file.save(audio_path)
        
        # Save reference text
        text_path = custom_voices_dir / "reference.txt"
        text_path.write_text(reference_text)
        
        logger.info(f"Voice samples saved: {voice_name}")
        
        return jsonify({
            "success": True,
            "voice_id": f"custom_{voice_name}",
            "message": "Voice samples saved. Full cloning will be available after F5-TTS setup is complete."
        })
        
    except Exception as e:
        logger.error(f"Clone error: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/config', methods=['GET'])
def get_config():
    """Get service configuration"""
    try:
        import torch
        cuda_available = torch.cuda.is_available()
    except:
        cuda_available = False
        
    return jsonify({
        "device": config.device,
        "cuda_available": cuda_available,
        "f5tts_available": config.f5tts_available,
        "output_dir": str(config.output_dir),
        "python_version": sys.version
    })

if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("F5-TTS Voice Service (Simplified)")
    print("=" * 60)
    print(f"Python version: {sys.version}")
    print(f"Device: {config.device}")
    print(f"F5-TTS Status: {'Ready' if config.f5tts_available else 'Setup in progress'}")
    print(f"Output directory: {config.output_dir}")
    print("=" * 60)
    print("\nNOTE: This is a simplified version that runs without F5-TTS.")
    print("Your app will use browser TTS as fallback until F5-TTS is configured.")
    print("=" * 60 + "\n")
    
    # Run server
    app.run(host='0.0.0.0', port=5001, debug=True)
