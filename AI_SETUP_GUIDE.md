# Aura AI - Setup Guide for AI Features 🤖

## Quick Start

Your AI assistant is ready to use! Here's how to activate the full intelligence:

### Step 1: Get Your Gemini API Key (Free!)

1. Go to: https://aistudio.google.com/app/apikey
2. Click "Create API Key"  
3. Copy the key (starts with `AIza...`)

### Step 2: Add Your API Key

1. Open the `.env` file in your project root
2. Replace `your_gemini_api_key_here` with your key:
   ```
   VITE_GEMINI_API_KEY=AIzaSyYourActualKeyHere
   ```
3. Save the file
4. Restart the dev server (`npm run dev`)

### Step 3: Test Your AI Agent!

Try these natural language commands:

**Create Tasks Automatically:**
- "Remind me to call mom tomorrow at 5pm"
- "I need to finish the project report by Friday"
- "Add task: buy groceries"

**Have Conversations:**
- "What should I focus on today?"
- "Help me prioritize my tasks"
- "What's my schedule like?"

**AI Features You'll Experience:**

✨ **Real-Time Streaming** - AI responses appear word-by-word like a human typing  
✨ **Automatic Task Creation** - Just mention tasks in conversation  
✨ **Typing Indicators** - See "Aura is thinking..." when AI processes  
✨ **Context Memory** - AI remembers your conversation  
✨ **Voice Speaking** - AI speaks responses aloud  
✨ **Smart Parsing** - Understands dates, times, and natural language  

### Without API Key (Demo Mode)

The app works without an API key using mock responses. You get:
- ✅ Basic chat interactions
- ✅ Task management
- ✅ Voice features
- ❌ Real AI intelligence
- ❌ Task parsing from natural language

### Troubleshooting

**Problem**: AI not responding  
**Solution**: Check your API key is correct in `.env`, restart dev server

**Problem**: Tasks not auto-creating  
**Solution**: Make sure you're signed in (tasks require authentication)

**Problem**: Build errors  
**Solution**: Run `npm install @google/generative-ai`

## Advanced: Gemini API Free Tier

- **Free Quota**: 60 requests per minute
- **Cost**: $0 for personal use within limits
- **Perfect for**: Personal assistants, demos, testing

Enjoy your intelligent AI assistant! 🚀
