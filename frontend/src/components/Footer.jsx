import React from 'react';
import { Sun, Moon, Info, ShieldCheck } from 'lucide-react';

const Footer = ({ theme, toggleTheme }) => {
  return (
    <footer className="footer-wrapper glass-card">
      <div className="footer-left">
        <Info size={14} className="footer-icon-info" />
        <span>
          © 2026 Lakshmi Tulasi | Sentify AI v2.1.0
        </span>
      </div>

      <div className="footer-center">
        <ShieldCheck size={14} className="footer-icon-shield" />
        <span>Stack: React + Flask + SQLite + scikit-learn</span>
      </div>

      <div className="footer-right">
        <button 
          className="btn btn-secondary btn-sm theme-toggle-btn" 
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? (
            <>
              <Sun size={14} className="icon-theme sun" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon size={14} className="icon-theme moon" />
              <span>Dark Mode</span>
            </>
          )}
        </button>
      </div>

      <style>{`
        .footer-wrapper {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 24px;
          border-radius: var(--radius-md);
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-top: auto;
          flex-wrap: wrap;
          gap: 16px;
        }

        .footer-left, .footer-center, .footer-right {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .footer-icon-info {
          color: var(--primary);
        }

        .footer-icon-shield {
          color: var(--positive);
        }

        .theme-toggle-btn {
          padding: 6px 12px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.775rem;
          background: rgba(255, 255, 255, 0.03);
        }

        .icon-theme {
          transition: transform 0.3s ease;
        }

        .theme-toggle-btn:hover .icon-theme {
          transform: rotate(30deg);
        }

        .sun {
          color: #f59e0b;
          filter: drop-shadow(0 0 4px rgba(245, 158, 11, 0.4));
        }

        .moon {
          color: #818cf8;
          filter: drop-shadow(0 0 4px rgba(129, 140, 248, 0.4));
        }

        @media (max-width: 768px) {
          .footer-wrapper {
            flex-direction: column;
            text-align: center;
            padding: 16px;
            gap: 12px;
          }
          .footer-left, .footer-center, .footer-right {
            justify-content: center;
          }
        }
      `}</style>
    </footer>
  );
};

export default Footer;
