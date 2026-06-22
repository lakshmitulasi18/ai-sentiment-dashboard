import React, { useState } from 'react';
import { UserPlus, KeyRound, User, AlertCircle, RefreshCw, Sparkles, CheckCircle2 } from 'lucide-react';

const Register = ({ onToggleLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim() || !confirmPassword.trim()) {
      setError('Please complete all fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://127.0.0.1:5000/api/register', {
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
        throw new Error(data.error || 'Failed to create account.');
      }

      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-wrapper animate-fade-in">
        <div className="auth-card glass-card success-card">
          <div className="auth-brand">
            <CheckCircle2 size={48} className="success-logo" />
            <h1>Account Created</h1>
            <p>Your user profile has been successfully registered on our SQLite database.</p>
          </div>
          <button className="btn btn-primary auth-submit" onClick={onToggleLogin}>
            Return to Login
          </button>
          <style>{`
            .success-logo {
              color: var(--positive);
              filter: drop-shadow(0 0 10px rgba(16, 185, 129, 0.3));
              margin-bottom: 20px;
            }
            .success-card {
              align-items: center;
              text-align: center;
              padding: 50px 30px;
            }
          `}</style>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-wrapper animate-fade-in">
      <div className="auth-card glass-card">
        <div className="auth-brand">
          <Sparkles size={32} className="brand-logo" />
          <h1>Sentify AI</h1>
          <p>Create a secure database workstation account</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="reg-username">Username</label>
            <div className="input-with-icon">
              <User size={18} className="input-icon" />
              <input
                id="reg-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose username"
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reg-password">Password</label>
            <div className="input-with-icon">
              <KeyRound size={18} className="input-icon" />
              <input
                id="reg-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reg-confirm">Confirm Password</label>
            <div className="input-with-icon">
              <KeyRound size={18} className="input-icon" />
              <input
                id="reg-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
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
                Registering account...
              </>
            ) : (
              <>
                <UserPlus size={16} />
                Create Credentials
              </>
            )}
          </button>
        </form>

        <div className="auth-toggle">
          <p>
            Already registered?{' '}
            <button className="btn-link" onClick={onToggleLogin} disabled={loading}>
              Sign In Instead
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
