# AI Brain Setup Instructions

The AI Brain feature has been implemented to persist your chat history in Supabase. Follow these steps to enable it:

## 1. Create Database Tables

Run the SQL script in your Supabase dashboard:

1. Go to your Supabase project: https://supabase.com/dashboard
2. Navigate to the **SQL Editor** tab
3. Copy and paste the contents of `database/schema.sql`
4. Click **Run** to execute the script

This will create:
- `conversations` table - stores conversation metadata
- `messages` table - stores individual chat messages
- Row Level Security (RLS) policies - ensures users only see their own data

## 2. Verify Setup

After running the SQL script:

1. Sign in to the app
2. Send a message in the chat
3. Refresh the page
4. Your chat history should be preserved

## Features

- **Automatic Persistence**: All messages are automatically saved to Supabase
- **User-Specific**: Each user has their own conversation history
- **Secure**: RLS policies ensure data privacy
- **Seamless**: Works transparently in the background

## How It Works

The "AI Brain" badge in the chat header indicates that your conversation is being remembered. When you:

1. **Send a message** → Saved to database
2. **Receive AI response** → Saved to database
3. **Refresh or log out** → History is preserved
4. **Log back in** → Previous conversation is loaded

## Troubleshooting

If chat history isn't working:

1. Verify the SQL script ran successfully in Supabase
2. Check browser console for errors
3. Ensure you're signed in
4. Check Supabase table viewer to see if messages are being saved
