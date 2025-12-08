# API Keys Setup Guide - Complete Walkthrough 🔑

Get your AI agent fully powered! Here's how to get all the API keys you need.

## 1. Google Gemini API (For AI Brain) - FREE ⭐

### Steps:
1. **Go to**: https://aistudio.google.com/app/apikey
2. **Sign in** with your Google account
3. Click **"Create API Key"**
4. Click **"Create API key in new project"** (or select existing project)
5. **Copy the key** (starts with `AIza...`)

### Add to Your App:
```bash
# Open .env file and add:
VITE_GEMINI_API_KEY=AIzaSyYourKeyHere
```

**Cost**: FREE
- 60 requests per minute
- Perfect for personal use

---

## 2. ElevenLabs API (For Voice Cloning) - FREE TRIAL 🎙️

### Steps:
1. **Go to**: https://elevenlabs.io/sign-up
2. **Sign up** (use Google or email)
3. Click your **profile icon** (top right)
4. Go to **"Profile + API Key"**
5. Click **"Copy"** next to API Key

### Add to Your App:
```bash
# Add to .env:
VITE_ELEVENLABS_API_KEY=your_key_here
```

**What You Get (FREE)**:
- 10,000 characters/month
- Voice cloning (1 custom voice)
- Ultra-realistic TTS

**Paid Plans** (if you need more):
- Starter: $5/month - 30,000 chars
- Creator: $22/month - 100,000 chars

---

## 3. Twilio (For Real Phone Calls) - FREE TRIAL 📞

### Steps:
1. **Go to**: https://www.twilio.com/try-twilio
2. **Sign up** (verify your email and phone)
3. You'll get **$15 free credit**!
4. Go to **Console Dashboard**
5. Find your credentials:
   - **Account SID**
   - **Auth Token**
   - **Phone Number** (get a free one from "Phone Numbers" section)

### Add to Your App:
```bash
# Add to .env:
VITE_TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxx
VITE_TWILIO_AUTH_TOKEN=your_auth_token
VITE_TWILIO_PHONE_NUMBER=+1234567890
```

**What You Get**:
- $15 free credit (~1,500 minutes of calls!)
- Free phone number
- SMS and Voice capabilities

**Cost After Trial**:
- $1/month for phone number
- $0.0085/minute for calls
- Very affordable for personal use

---

## 4. Your Complete .env File

After getting all keys, your `.env` should look like:

```env
# Supabase (Database)
VITE_SUPABASE_URL=https://xbqpplojbyagofybyfxk.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Google Gemini (AI Brain)
VITE_GEMINI_API_KEY=AIzaSyYourKeyHere

# ElevenLabs (Voice Cloning)
VITE_ELEVENLABS_API_KEY=your_elevenlabs_key

# Twilio (Phone Calls)
VITE_TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxx
VITE_TWILIO_AUTH_TOKEN=your_auth_token
VITE_TWILIO_PHONE_NUMBER=+1234567890
```

---

## 5. Install Required Packages

Once you have the keys, I'll install the necessary packages:

```bash
npm install elevenlabs twilio @google/generative-ai
```

---

## Quick Setup Checklist

- [ ] Get Gemini API key from Google AI Studio
- [ ] Get ElevenLabs key (sign up free)
- [ ] Get Twilio credentials (free $15 credit)
- [ ] Add all keys to `.env` file
- [ ] Restart dev server

---

## Security Reminder 🔒

**NEVER**:
- Share these API keys publicly
- Commit `.env` to Git (it's already in `.gitignore`)
- Post keys in screenshots/forums

**ALWAYS**:
- Keep keys in `.env` file only
- Regenerate keys if compromised
- Monitor usage dashboards

---

## Need Help?

If you get stuck on any step:
1. Check the service's documentation
2. Verify your `.env` file format
3. Make sure to restart the dev server after adding keys

Once you have the keys, let me know and I'll implement all the autonomous features! 🚀
