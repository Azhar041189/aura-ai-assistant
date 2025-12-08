import React, { useState, useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import AvatarDisplay from './AvatarDisplay';
import SettingsModal from '../SettingsModal';
import TypingIndicator from './TypingIndicator';
import { Sparkles, Settings, Video } from 'lucide-react';
import { speak } from '../../services/voiceService';
import { aiService } from '../../services/aiService';
import { chatHistoryService } from '../../services/chatHistoryService';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabaseClient';

const ChatWindow = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm Aura, your AI assistant. I can help you create tasks, manage your schedule, and have conversations. How can I help you today?",
      sender: 'ai',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [showAvatar, setShowAvatar] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [customAvatar, setCustomAvatar] = useState(null);
  const [selectedVoiceName, setSelectedVoiceName] = useState(null);
  const [conversationId, setConversationId] = useState(null);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages, isTyping]);

  // Load conversation history when user logs in
  useEffect(() => {
    if (user) {
      loadConversationHistory();
    } else {
      // Reset to welcome message when logged out
      setMessages([{
        id: 1,
        text: "Hello! I'm Aura, your AI assistant. I can help you create tasks, manage your schedule, and have conversations. How can I help you today?",
        sender: 'ai',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
      setConversationId(null);
    }
  }, [user]);

  const loadConversationHistory = async () => {
    const conversation = await chatHistoryService.getOrCreateConversation(user.id);
    if (conversation) {
      setConversationId(conversation.id);
      const history = await chatHistoryService.loadMessages(conversation.id);
      if (history.length > 0) {
        setMessages(history);
      }
    }
  };

  const speakText = (text) => {
    // Use ElevenLabs TTS if API key is set, otherwise fallback to browser TTS
    speak(text);
    setIsSpeaking(true);
    const approxDuration = Math.max(text.split(' ').length * 300, 1000);
    setTimeout(() => setIsSpeaking(false), approxDuration);
  };

  const createTaskFromNL = async (taskText, deadline = null) => {
    if (!user) return false;
    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert([
          { text: taskText, user_id: user.id, deadline: deadline }
        ])
        .select();
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error creating task:', error);
      return false;
    }
  };

  const handleSend = async (text) => {
    const newMessage = {
      id: Date.now(),
      text,
      sender: 'user',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, newMessage]);

    // Save user message to database
    if (user && conversationId) {
      await chatHistoryService.saveMessage(conversationId, 'user', text);
    }

    const taskInfo = aiService.parseTask(text);
    setIsTyping(true);
    try {
      let responseText = '';
      const aiMsgId = Date.now() + 1;
      for await (const chunk of aiService.chatStream(text, messages)) {
        responseText += chunk;
        setMessages(prev => {
          const existing = prev.find(m => m.id === aiMsgId);
          if (existing) {
            return prev.map(m => m.id === aiMsgId ? { ...m, text: responseText } : m);
          } else {
            return [...prev, {
              id: aiMsgId,
              text: responseText,
              sender: 'ai',
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }];
          }
        });
      }
      setIsTyping(false);

      // Save AI response to database
      if (user && conversationId) {
        await chatHistoryService.saveMessage(conversationId, 'ai', responseText);
      }

      if (taskInfo.hasTask && user) {
        const created = await createTaskFromNL(taskInfo.text, taskInfo.deadline);
        if (created) {
          const taskConfirmMsg = {
            id: Date.now() + 2,
            text: `✅ I've created the task "${taskInfo.text}"${taskInfo.deadline ? ` with deadline: ${taskInfo.deadline}` : ''} for you!`,
            sender: 'ai',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          setMessages(prev => [...prev, taskConfirmMsg]);

          // Save task confirmation message
          if (conversationId) {
            await chatHistoryService.saveMessage(conversationId, 'ai', taskConfirmMsg.text);
          }

          speakText(taskConfirmMsg.text);
        }
      } else {
        speakText(responseText);
      }
    } catch (error) {
      console.error('AI Error:', error);
      setIsTyping(false);
      const errorMsg = {
        id: Date.now() + 1,
        text: `I'm having trouble thinking right now. Error: ${error.message || error}`,
        sender: 'ai',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    }
  };

  const handleSettingsSave = (settings) => {
    if (settings.avatar) setCustomAvatar(settings.avatar);
    if (settings.voice) setSelectedVoiceName(settings.voice);
  };

  return (
    <div className="chat-window">
      <header className="chat-header glass-panel">
        <div className="header-info">
          <h2>AI Assistant</h2>
          <span className="status-indicator">
            <span className="dot"></span> Online
          </span>
        </div>
        <div className="header-actions">
          <div className="memory-badge" title="AI Memory Active">
            <Sparkles size={14} className="memory-icon" />
            <span>AI Brain</span>
          </div>
          <button
            className={`btn-icon ${showAvatar ? 'active' : ''}`}
            onClick={() => setShowAvatar(!showAvatar)}
            title="Toggle Video Avatar"
          >
            <Video size={20} color={showAvatar ? 'var(--primary)' : 'currentColor'} />
          </button>
          <button className="btn-icon" onClick={() => setShowSettings(true)}>
            <Settings size={20} />
          </button>
        </div>
      </header>

      <div className="content-area">
        {showAvatar && (
          <div className="avatar-section">
            <AvatarDisplay isSpeaking={isSpeaking} customImage={customAvatar} />
          </div>
        )}
        <div className="messages-area">
          {messages.map(msg => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {isTyping && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <ChatInput onSend={handleSend} />

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onSave={handleSettingsSave}
      />

      <style>{`
        .chat-window { height: 100%; display: flex; flex-direction: column; position: relative; }
        .chat-header { padding: 1.5rem 2rem; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); background: rgba(15, 17, 21, 0.8); z-index: 5; }
        .header-info h2 { font-size: 1.25rem; font-weight: 600; margin-bottom: 4px; }
        .status-indicator { font-size: 0.85rem; color: var(--text-muted); display: flex; align-items: center; gap: 6px; }
        .dot { width: 8px; height: 8px; background-color: #10b981; border-radius: 50%; box-shadow: 0 0 8px rgba(16, 185, 129, 0.4); }
        .header-actions { display: flex; align-items: center; gap: 8px; }
        .memory-badge { display: flex; align-items: center; gap: 6px; padding: 6px 12px; background: rgba(99, 102, 241, 0.1); border: 1px solid rgba(99, 102, 241, 0.3); border-radius: 20px; font-size: 0.75rem; color: var(--primary); margin-right: 12px; }
        .memory-icon { animation: pulse-slow 3s infinite; }
        .content-area { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
        .avatar-section { padding: 1rem 2rem 0 2rem; animation: slideDown 0.3s ease-out; }
        .messages-area { flex: 1; overflow-y: auto; padding: 2rem; padding-bottom: 1rem; }
        @keyframes slideDown { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse-slow { 0%, 100% { opacity: 0.6; } 50% { opacity: 1; } }
      `}</style>
    </div>
  );
};

export default ChatWindow;
