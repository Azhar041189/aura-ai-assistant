import React, { useState } from 'react';
import { X, Mail, Lock, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const AuthModal = ({ isOpen, onClose }) => {
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const { signIn, signUp } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const { error } = isSignUp
                ? await signUp(email, password)
                : await signIn(email, password);

            if (error) throw error;

            if (isSignUp) {
                setError('Check your email for the confirmation link!');
            } else {
                onClose();
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="auth-modal glass-panel">
                <div className="modal-header">
                    <h3>{isSignUp ? 'Create Account' : 'Welcome Back'}</h3>
                    <button onClick={onClose} className="btn-icon"><X size={20} /></button>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="input-group">
                        <Mail size={18} className="input-icon" />
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <Lock size={18} className="input-icon" />
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                        />
                    </div>

                    {error && <div className={`error-message ${isSignUp && error.includes('email') ? 'success' : ''}`}>{error}</div>}

                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? 'Processing...' : (isSignUp ? 'Sign Up' : 'Sign In')}
                    </button>

                    <div className="auth-switch">
                        {isSignUp ? 'Already have an account?' : "Don't have an account?"}
                        <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="link-btn">
                            {isSignUp ? 'Sign In' : 'Sign Up'}
                        </button>
                    </div>
                </form>

                <style>{`
          .auth-modal {
            width: 400px;
            max-width: 90vw;
            background: var(--bg-panel);
            border-radius: var(--radius-lg);
            padding: 2rem;
          }

          .auth-form {
            display: flex;
            flex-direction: column;
            gap: 1rem;
            margin-top: 1.5rem;
          }

          .input-group {
            position: relative;
            display: flex;
            align-items: center;
          }

          .input-icon {
            position: absolute;
            left: 12px;
            color: var(--text-muted);
          }

          .input-group input {
            width: 100%;
            padding: 12px 12px 12px 42px;
            background: var(--bg-app);
            border: 1px solid var(--border);
            border-radius: var(--radius-md);
            color: var(--text-main);
            outline: none;
            transition: border-color 0.2s;
          }

          .input-group input:focus {
            border-color: var(--primary);
          }

          .error-message {
            padding: 10px;
            background: rgba(239, 68, 68, 0.1);
            border: 1px solid rgba(239, 68, 68, 0.3);
            border-radius: var(--radius-md);
            color: #ef4444;
            font-size: 0.85rem;
          }

          .error-message.success {
            background: rgba(16, 185, 129, 0.1);
            border-color: rgba(16, 185, 129, 0.3);
            color: #10b981;
          }

          .auth-switch {
            text-align: center;
            font-size: 0.9rem;
            color: var(--text-muted);
            display: flex;
            gap: 6px;
            justify-content: center;
          }

          .link-btn {
            background: none;
            border: none;
            color: var(--primary);
            cursor: pointer;
            font-weight: 600;
            padding: 0;
          }

          .link-btn:hover {
            text-decoration: underline;
          }
        `}</style>
            </div>
        </div>
    );
};

export default AuthModal;
