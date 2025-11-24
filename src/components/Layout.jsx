import React, { useState } from 'react';
import { MessageSquare, CheckSquare, Mic, Settings, Star, Menu, LogOut, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from './Auth/AuthModal';

const Layout = ({ children, activeTab, onTabChange }) => {
  const { user, signOut } = useAuth();
  const [showAuth, setShowAuth] = useState(false);

  const navItems = [
    { id: 'chat', icon: MessageSquare, label: 'Assistant' },
    { id: 'tasks', icon: CheckSquare, label: 'Tasks' },
    { id: 'voice', icon: Mic, label: 'Voice Mode' },
  ];

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="layout-container">
      {/* Sidebar */}
      <aside className="sidebar glass-panel">
        <div className="logo-area flex-center">
          <div className="logo-icon flex-center">
            <Star size={20} fill="currentColor" />
          </div>
          <span className="logo-text">Aura AI</span>
        </div>

        <nav className="nav-menu">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => onTabChange(item.id)}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          {user ? (
            <div className="user-profile">
              <div className="user-avatar">
                <User size={18} />
              </div>
              <div className="user-info">
                <div className="user-email">{user.email}</div>
                <button onClick={handleSignOut} className="sign-out-btn">
                  <LogOut size={14} />
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <button className="nav-item auth-btn" onClick={() => setShowAuth(true)}>
              <User size={20} />
              <span>Sign In</span>
            </button>
          )}
          <button className="nav-item premium-btn">
            <Star size={18} />
            <span>Upgrade to Pro</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {children}
      </main>

      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} />

      <style>{`
        .layout-container {
          display: flex;
          width: 100vw;
          height: 100vh;
          background: radial-gradient(circle at top right, #1e1b4b, #0f1115 40%);
        }

        .sidebar {
          width: 260px;
          height: 96vh;
          margin: 2vh;
          border-radius: var(--radius-lg);
          display: flex;
          flex-direction: column;
          padding: 1.5rem;
          z-index: 10;
        }

        .logo-area {
          margin-bottom: 2rem;
          justify-content: flex-start;
          gap: 12px;
        }

        .logo-icon {
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, var(--primary), var(--accent));
          border-radius: 10px;
          color: white;
          box-shadow: 0 4px 12px var(--primary-glow);
        }

        .logo-text {
          font-weight: 700;
          font-size: 1.25rem;
          letter-spacing: -0.5px;
        }

        .nav-menu {
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: var(--radius-md);
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-size: 0.95rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          text-align: left;
        }

        .nav-item:hover {
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-main);
        }

        .nav-item.active {
          background: rgba(99, 102, 241, 0.1);
          color: var(--primary);
        }

        .sidebar-footer {
          display: flex;
          flex-direction: column;
          gap: 8px;
          border-top: 1px solid var(--border);
          padding-top: 1rem;
        }

        .premium-btn {
          background: linear-gradient(90deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1));
          border: 1px solid rgba(139, 92, 246, 0.2);
          color: var(--accent);
        }
        
        .premium-btn:hover {
          background: linear-gradient(90deg, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.2));
        }

        .user-profile {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          background: rgba(255,255,255,0.03);
          border-radius: var(--radius-md);
          margin-bottom: 8px;
        }

        .user-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--primary), var(--accent));
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .user-info {
          flex: 1;
          min-width: 0;
        }

        .user-email {
          font-size: 0.85rem;
          color: var(--text-main);
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sign-out-btn {
          background: none;
          border: none;
          color: var(--text-muted);
          font-size: 0.75rem;
          cursor: pointer;
          padding: 2px 0;
          display: flex;
          align-items: center;
          gap: 4px;
          transition: color 0.2s;
        }

        .sign-out-btn:hover {
          color: var(--primary);
        }

        .auth-btn {
          background: rgba(99, 102, 241, 0.1);
          border: 1px solid rgba(99, 102, 241, 0.2);
          color: var(--primary);
          margin-bottom: 8px;
        }

        .auth-btn:hover {
          background: rgba(99, 102, 241, 0.15);
        }

        .main-content {
          flex: 1;
          height: 100vh;
          position: relative;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default Layout;
