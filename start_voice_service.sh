#!/bin/bash

echo "============================================================"
echo "F5-TTS Voice Service Startup"
echo "============================================================"
echo ""

cd "$(dirname "$0")/voice_backend"

if [ ! -d "venv" ]; then
    echo "Error: Virtual environment not found!"
    echo "Please run setup.py first:"
    echo "  cd voice_backend"
    echo "  python setup.py"
    echo ""
    exit 1
fi

echo "Activating virtual environment..."
source venv/bin/activate

echo ""
echo "Starting F5-TTS voice service..."
echo "Service will be available at http://localhost:5001"
echo ""
echo "Press Ctrl+C to stop the service"
echo ""

python voice_service.py
