# Aura AI Assistant 🤖✨

A premium AI Personal Assistant with voice, video, and task management capabilities. Built with React, Vite, and Supabase.

## Features

- 🎯 **Smart Task Management** - Create, manage, and sync tasks across all devices
- 💬 **AI Chat Assistant** - Interactive chat with AI responses and text-to-speech
- 🎭 **Video Avatar** - Animated AI avatar with advanced lipsync
- 🎙️ **Voice Cloning Lab** - Record and create custom AI voices
- 🔐 **Secure Authentication** - Email-based auth with Supabase
- 📱 **Progressive Web App** - Install on any device (Android, iOS, Windows, Mac)
- ☁️ **Cloud Sync** - All your data syncs automatically via Supabase
- 🌙 **Premium Dark UI** - Glassmorphism design with smooth animations

## Tech Stack

- **Frontend**: React 18 + Vite
- **Backend**: Supabase (PostgreSQL + Auth)
- **Styling**: Vanilla CSS with CSS Variables
- **PWA**: vite-plugin-pwa
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 16+ 
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd ai_assistant
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file with your Supabase credentials:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Run the database schema in your Supabase SQL editor:
```sql
-- Copy the contents from database/schema.sql
```

5. Start the development server:
```bash
npm run dev
```

## Building for Production

```bash
npm run build
```

## Deployment

The app can be deployed to:
- Vercel
- Netlify
- GitHub Pages
- Any static hosting provider

## Environment Variables

- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anonymous key

## License

MIT

## Author

Built with ❤️ using Antigravity AI
