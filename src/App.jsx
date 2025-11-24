import React, { useState } from 'react';
import Layout from './components/Layout';
import ChatWindow from './components/Chat/ChatWindow';
import TaskManager from './components/Tasks/TaskManager';
import InstallPrompt from './components/InstallPrompt';

function App() {
  const [activeTab, setActiveTab] = useState('chat');

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'chat' && <ChatWindow />}
      {activeTab === 'tasks' && <TaskManager />}
      {activeTab === 'voice' && <div className="flex-center" style={{ height: '100%' }}><h2>Voice Mode Coming Soon</h2></div>}
      <InstallPrompt />
    </Layout>
  );
}

export default App;
