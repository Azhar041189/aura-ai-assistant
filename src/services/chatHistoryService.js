import { supabase } from '../lib/supabaseClient';

/**
 * Chat History Service
 * Manages conversation persistence in Supabase
 */

export const chatHistoryService = {
    /**
     * Get or create a conversation for the current user
     */
    async getOrCreateConversation(userId) {
        try {
            // Try to get the most recent conversation
            const { data: conversations, error: fetchError } = await supabase
                .from('conversations')
                .select('*')
                .eq('user_id', userId)
                .order('updated_at', { ascending: false })
                .limit(1);

            if (fetchError) throw fetchError;

            if (conversations && conversations.length > 0) {
                return conversations[0];
            }

            // Create a new conversation if none exists
            const { data: newConversation, error: createError } = await supabase
                .from('conversations')
                .insert([{
                    user_id: userId,
                    title: 'New Conversation',
                }])
                .select()
                .single();

            if (createError) throw createError;
            return newConversation;
        } catch (error) {
            console.error('Error getting/creating conversation:', error);
            return null;
        }
    },

    /**
     * Load messages for a conversation
     */
    async loadMessages(conversationId) {
        try {
            const { data, error } = await supabase
                .from('messages')
                .select('*')
                .eq('conversation_id', conversationId)
                .order('created_at', { ascending: true });

            if (error) throw error;

            // Transform to app format
            return data.map(msg => ({
                id: msg.id,
                text: msg.text,
                sender: msg.sender,
                time: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }));
        } catch (error) {
            console.error('Error loading messages:', error);
            return [];
        }
    },

    /**
     * Save a message to the conversation
     */
    async saveMessage(conversationId, sender, text) {
        try {
            const { data, error } = await supabase
                .from('messages')
                .insert([{
                    conversation_id: conversationId,
                    sender,
                    text
                }])
                .select()
                .single();

            if (error) throw error;

            // Update conversation's updated_at timestamp
            await supabase
                .from('conversations')
                .update({ updated_at: new Date().toISOString() })
                .eq('id', conversationId);

            return data;
        } catch (error) {
            console.error('Error saving message:', error);
            return null;
        }
    },

    /**
     * Clear conversation history
     */
    async clearConversation(conversationId) {
        try {
            const { error } = await supabase
                .from('messages')
                .delete()
                .eq('conversation_id', conversationId);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error clearing conversation:', error);
            return false;
        }
    }
};
