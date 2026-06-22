import React, { useState } from 'react';
import { LogIn, KeyRound, User, AlertCircle, RefreshCw, Sparkles } from 'lucide-react';

const Login = ({ onAuthSuccess, onToggleRegister }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please enter both a username and password.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://127.0.0.1:5000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: username.trim(),
          password: password.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to authenticate user.');
      }

      // Save token in storage & trigger app callback
      localStorage.setItem('sentify_token', data.token);
      localStorage.setItem('sentify_user', JSON.stringify(data.user));
      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message || 'Error occurred during login. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper animate-fade-in">
      <div className="auth-card glass-card">
        <div className="auth-brand">
          <Sparkles size={32} className="brand-logo" />
          <h1>Sentify AI</h1>
          <p>Sign in to your sentiment analytics workstation</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="login-username">Username</label>
            <div className="input-with-icon">
              <User size={18} className="input-icon" />
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="input-with-icon">
              <KeyRound size={18} className="input-icon" />
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={loading}
              />
            </div>
          </div>

          {error && (
            <div className="error-banner">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
            {loading ? (
              <>
                <RefreshCw size={16} className="spinner" />
                Authenticating...
              </>
            ) : (
              <>
                <LogIn size={16} />
                Access Workstation
              </>
            )}
          </button>
        </form>

        <div className="auth-toggle">
          <p>
            New here?{' '}
            <button className="btn-link" onClick={onToggleRegister} disabled={loading}>
              Create an Account
            </button>
          </p>
        </div>
      </div>

      <style>{`
        .auth-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          width: 100%;
          padding: 20px;
        }

        .auth-card {
          width: 100%;
          max-width: 420px;
          padding: 40px 30px;
          display: flex;
          flex-direction: column;
          gap: 30px;
        }

        .auth-brand {
          text-align: center;
        }

        .brand-logo {
          color: var(--primary);
          filter: drop-shadow(0 0 8px var(--primary-glow));
          margin-bottom: 12px;
        }

        .auth-brand h1 {
          font-size: 2.25rem;
          font-weight: 800;
          margin-bottom: 6px;
        }

        .auth-brand p {
          font-size: 0.9rem;
        }

        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-with-icon .input-icon {
          position: absolute;
          left: 16px;
          color: var(--text-muted);
        }

        .input-with-icon input {
          padding-left: 46px;
        }

        .auth-submit {
          margin-top: 10px;
          width: 100%;
          padding: 12px;
        }

        .auth-toggle {
          text-align: center;
          font-size: 0.9rem;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          padding-top: 20px;
        }
      `}</style>
    </div>
  );
};

export default Login;
