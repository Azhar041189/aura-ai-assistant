"""
F5-TTS Setup Script
Automates the installation and setup of F5-TTS voice cloning system
"""
import os
import sys
import subprocess
import platform

def run_command(cmd, cwd=None):
    """Run a shell command and return the result"""
    print(f"\n>>> Running: {cmd}")
    result = subprocess.run(cmd, shell=True, cwd=cwd, capture_output=True, text=True)
    if result.stdout:
        print(result.stdout)
    if result.stderr:
        print(result.stderr, file=sys.stderr)
    return result.returncode == 0

def check_gpu():
    """Check if NVIDIA GPU is available"""
    try:
        result = subprocess.run(['nvidia-smi'], capture_output=True, text=True)
        return result.returncode == 0
    except FileNotFoundError:
        return False

def main():
    print("=" * 60)
    print("F5-TTS Voice Cloning Setup")
    print("=" * 60)
    
    # Check for GPU
    has_gpu = check_gpu()
    if has_gpu:
        print("\n✓ NVIDIA GPU detected - will install CUDA-enabled PyTorch")
    else:
        print("\n⚠ No NVIDIA GPU detected - will install CPU-only PyTorch")
    
    # Get the voice_backend directory
    backend_dir = os.path.dirname(os.path.abspath(__file__))
    
    # Create virtual environment
    print("\n[1/5] Creating Python virtual environment...")
    venv_dir = os.path.join(backend_dir, "venv")
    if not os.path.exists(venv_dir):
        if not run_command(f"python -m venv venv", cwd=backend_dir):
            print("❌ Failed to create virtual environment")
            return False
    else:
        print("Virtual environment already exists")
    
    # Determine pip command based on OS
    if platform.system() == "Windows":
        pip_cmd = os.path.join(venv_dir, "Scripts", "pip")
        python_cmd = os.path.join(venv_dir, "Scripts", "python")
    else:
        pip_cmd = os.path.join(venv_dir, "bin", "pip")
        python_cmd = os.path.join(venv_dir, "bin", "python")
    
    # Upgrade pip
    print("\n[2/5] Upgrading pip...")
    run_command(f'"{pip_cmd}" install --upgrade pip', cwd=backend_dir)
    
    # Install PyTorch
    print("\n[3/5] Installing PyTorch...")
    if has_gpu:
        # Use latest PyTorch with CUDA support
        torch_cmd = f'"{pip_cmd}" install torch torchaudio --index-url https://download.pytorch.org/whl/cu121'
    else:
        # Use latest CPU-only PyTorch
        torch_cmd = f'"{pip_cmd}" install torch torchaudio'
    
    if not run_command(torch_cmd, cwd=backend_dir):
        print("❌ Failed to install PyTorch")
        return False
    
    # Install other requirements
    print("\n[4/5] Installing other dependencies...")
    if not run_command(f'"{pip_cmd}" install -r requirements.txt', cwd=backend_dir):
        print("❌ Failed to install requirements")
        return False
    
    # Clone F5-TTS repository
    print("\n[5/5] Cloning F5-TTS repository...")
    f5_tts_dir = os.path.join(backend_dir, "F5-TTS")
    if not os.path.exists(f5_tts_dir):
        if not run_command("git clone https://github.com/SWivid/F5-TTS.git", cwd=backend_dir):
            print("❌ Failed to clone F5-TTS repository")
            return False
    else:
        print("F5-TTS repository already exists")
    
    # Install F5-TTS
    print("\nInstalling F5-TTS package...")
    if not run_command(f'"{pip_cmd}" install -e F5-TTS', cwd=backend_dir):
        print("❌ Failed to install F5-TTS")
        return False
    
    print("\n" + "=" * 60)
    print("✓ Setup completed successfully!")
    print("=" * 60)
    print("\nNext steps:")
    print("1. Activate the virtual environment:")
    if platform.system() == "Windows":
        print(f"   cd voice_backend && venv\\Scripts\\activate")
    else:
        print(f"   cd voice_backend && source venv/bin/activate")
    print("2. Start the voice service:")
    print("   python voice_service.py")
    print("\n")
    
    return True

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
