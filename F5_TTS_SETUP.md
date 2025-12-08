# F5-TTS Voice Cloning Setup Guide

This guide will help you set up F5-TTS voice cloning for your AI assistant.

## Prerequisites

- **Python 3.10 or higher** - [Download Python](https://www.python.org/downloads/)
- **Git** - [Download Git](https://git-scm.com/downloads)
- **NVIDIA GPU** (recommended) - For faster synthesis. CPU mode also supported.
- **8GB RAM minimum** (16GB recommended)
- **~5GB disk space** for models and dependencies

## Quick Start

### 1. Run the Setup Script

Open a terminal in the project directory and run:

```bash
cd voice_backend
python setup.py
```

This script will:
- ✓ Detect your GPU (CUDA) or use CPU mode
- ✓ Create a Python virtual environment
- ✓ Install PyTorch with appropriate CUDA support
- ✓ Clone the F5-TTS repository
- ✓ Install all required dependencies

**Note:** The setup process may take 10-15 minutes depending on your internet speed.

### 2. Activate the Virtual Environment

**Windows:**
```bash
cd voice_backend
venv\Scripts\activate
```

**Linux/Mac:**
```bash
cd voice_backend
source venv/bin/activate
```

### 3. Start the Voice Service

```bash
python voice_service.py
```

You should see:
```
============================================================
F5-TTS Voice Service
============================================================
Device: cuda  (or cpu)
Output directory: C:\...\voice_backend\outputs
============================================================

 * Running on http://0.0.0.0:5001
```

### 4. Start Your AI Assistant

In a **new terminal**, start the frontend:

```bash
npm run dev
```

The assistant will automatically detect and use F5-TTS for voice synthesis!

## Using Pre-trained Voices

The service comes with several pre-trained voices:
- **default** - Standard F5-TTS voice
- **female_1** - Clear female voice
- **male_1** - Deep male voice

You can select voices through the settings UI in your AI assistant.

## Cloning Your Own Voice

### Step 1: Prepare Voice Samples

Record 3-10 seconds of clear audio:
- Use a quiet environment
- Speak naturally and clearly
- Save as WAV or MP3 format
- Include the exact text you're speaking

### Step 2: Upload Through the UI

1. Open your AI assistant
2. Go to Settings → Voice Settings
3. Click "Clone Voice"
4. Upload your audio file
5. Enter the reference text (what was spoken in the audio)
6. Give your voice a name
7. Click "Create Voice"

### Step 3: Use Your Cloned Voice

Your custom voice will appear in the voice selection dropdown. Select it and start talking!

## Troubleshooting

### Service Won't Start

**Error: "No module named 'f5_tts'"**
- Solution: Make sure you ran `setup.py` and it completed successfully
- Try: `pip install -e F5-TTS` inside the voice_backend directory

**Error: "CUDA out of memory"**
- Solution: Your GPU doesn't have enough memory
- Try: Force CPU mode by setting `DEVICE=cpu` in `voice_backend/.env`

### Slow Synthesis

**If synthesis takes more than 10 seconds:**
- You're likely using CPU mode
- Consider upgrading to a system with an NVIDIA GPU
- Reduce text length for faster processing

### Service Not Detected

**Frontend shows "F5-TTS service not available":**
1. Check if voice service is running: `http://localhost:5001/health`
2. Verify `.env` has `VITE_VOICE_SERVICE_URL=http://localhost:5001`
3. Restart the frontend: `npm run dev`

### Poor Voice Quality

**Cloned voice doesn't sound good:**
- Use higher quality audio samples (24kHz or higher)
- Record in a quiet environment
- Provide 5-10 seconds of audio (not too short)
- Speak clearly and naturally
- Try multiple samples and pick the best result

## Configuration

### Environment Variables

Edit `voice_backend/.env`:

```env
# Force CPU mode (if GPU issues)
DEVICE=cpu

# Change server port
FLASK_PORT=5001

# Output directory
OUTPUT_DIR=outputs
```

Edit `.env` in project root:

```env
# Enable/disable F5-TTS
VITE_USE_F5_TTS=true

# Voice service URL
VITE_VOICE_SERVICE_URL=http://localhost:5001

# Enable browser TTS fallback
VITE_VOICE_FALLBACK_TO_BROWSER=true
```

## Advanced Usage

### API Endpoints

The voice service exposes these endpoints:

- `GET /health` - Check service status
- `GET /voices` - List available voices
- `POST /synthesize` - Generate speech
  ```json
  {
    "text": "Hello world",
    "voice_id": "default"
  }
  ```
- `POST /clone-voice` - Upload voice samples
- `GET /config` - Get service configuration

### Running as a Background Service

**Windows (using NSSM):**
```bash
nssm install F5TTS "C:\path\to\venv\Scripts\python.exe" "C:\path\to\voice_service.py"
nssm start F5TTS
```

**Linux (using systemd):**
Create `/etc/systemd/system/f5tts.service`:
```ini
[Unit]
Description=F5-TTS Voice Service
After=network.target

[Service]
Type=simple
User=your_user
WorkingDirectory=/path/to/voice_backend
ExecStart=/path/to/venv/bin/python voice_service.py
Restart=always

[Install]
WantedBy=multi-user.target
```

Then:
```bash
sudo systemctl enable f5tts
sudo systemctl start f5tts
```

## Performance Tips

1. **GPU Acceleration**: Use an NVIDIA GPU for 10-20x faster synthesis
2. **Batch Processing**: Synthesize longer texts in one request instead of multiple short ones
3. **Caching**: The service caches model weights after first load
4. **Memory**: Close other GPU-intensive applications when using F5-TTS

## Ethical Considerations

> [!CAUTION]
> **Voice Cloning Ethics**
> - Only clone voices you have explicit permission to use
> - Never use voice cloning for impersonation or fraud
> - Consider adding disclaimers when using cloned voices
> - Respect privacy and consent

## Getting Help

- **F5-TTS GitHub**: https://github.com/SWivid/F5-TTS
- **Issues**: Check the Issues tab for common problems
- **Documentation**: See F5-TTS official docs for advanced features

## Next Steps

- ✓ Experiment with different voices
- ✓ Clone your own voice
- ✓ Integrate with your AI workflows
- ✓ Share feedback and improvements!

---

**Happy voice cloning! 🎙️**
