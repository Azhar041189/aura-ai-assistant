# GitHub Setup Instructions

Your local Git repository is ready! Follow these steps to push to GitHub:

## Step 1: Create a New Repository on GitHub

1. Go to: https://github.com/new
2. Repository name: `aura-ai-assistant` (or any name you prefer)
3. Description: "AI Personal Assistant with Voice, Video & Task Management"
4. Make it **Public** or **Private** (your choice)
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

## Step 2: Push Your Code

After creating the repository, run these commands in your terminal:

```bash
cd C:\Users\rakes\.gemini\antigravity\scratch\ai_assistant

# Add the remote repository
git remote add origin https://github.com/Azhar041189/aura-ai-assistant.git

# Push to GitHub
git push -u origin main
```

## Important Notes

⚠️ **Security**: Your `.env` file with Supabase credentials is in `.gitignore` and will NOT be pushed to GitHub. This keeps your API keys safe!

✅ After pushing, your repository will be live at:
https://github.com/Azhar041189/aura-ai-assistant

## Optional: Deploy to Vercel

1. Go to https://vercel.com
2. Import your GitHub repository
3. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy!

Your app will be live in minutes! 🚀
