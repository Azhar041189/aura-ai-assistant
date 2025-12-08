import React, { useState } from 'react';
import Layout from './components/Layout';
import ChatWindow from './components/Chat/ChatWindow';
import TaskManager from './components/Tasks/TaskManager';
import VoiceAgent from './components/Voice/VoiceAgent';
import InstallPrompt from './components/InstallPrompt';

function App() {
  const [activeTab, setActiveTab] = useState('chat');

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'chat' && <ChatWindow />}
      {activeTab === 'tasks' && <TaskManager />}
      {activeTab === 'voice' && <VoiceAgent />}
      <InstallPrompt />
    </Layout>
  );
}

export default App;
