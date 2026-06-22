import React from 'react';
import { LayoutDashboard, MessageSquarePlus, UploadCloud, History, Sparkles, User, LogOut } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, user, onLogout }) => {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'analyze', label: 'Analyze Text', icon: MessageSquarePlus },
    { id: 'upload', label: 'Bulk Upload', icon: UploadCloud },
    { id: 'history', label: 'History & Logs', icon: History },
    { id: 'developer', label: 'Developer', icon: User }
  ];

  return (
    <div className="sidebar-container">
      <div className="sidebar-brand">
        <Sparkles size={24} className="brand-icon" />
        <span className="brand-name">Sentify AI</span>
      </div>
      
      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
            >
              <IconComponent size={20} className="nav-item-icon" />
              <span className="nav-item-label">{item.label}</span>
              {isActive && <div className="active-indicator" />}
            </button>
          );
        })}
      </nav>

      {/* Logged in User Card */}
      {user && (
        <div className="sidebar-user-section">
          <div className="user-info-box">
            <div className="user-avatar-small">
              {user.username.substring(0, 2).toUpperCase()}
            </div>
            <div className="user-details">
              <span className="username-text" title={user.username}>{user.username}</span>
              <span className="user-role-text">Operator</span>
            </div>
          </div>
          <button className="btn-logout" onClick={onLogout} title="Log Out Session">
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      )}
      
      <div className="sidebar-footer">
        <p className="footer-title">Academic Edition v2.1.0</p>
        <p className="footer-desc">Flask + React + SQLite</p>
      </div>

      <style>{`
        .sidebar-container {
          width: var(--sidebar-width);
          background: rgba(10, 15, 30, 0.9);
          border-right: 1px solid var(--panel-border);
          padding: 30px 20px;
          display: flex;
          flex-direction: column;
          position: fixed;
          top: 0;
          bottom: 0;
          left: 0;
          z-index: 100;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          transition: background 0.3s ease, border-color 0.3s ease;
        }

        .sidebar-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 40px;
          padding: 0 8px;
        }

        .brand-icon {
          color: var(--primary);
          filter: drop-shadow(0 0 8px var(--primary-glow));
          animation: pulse 3s infinite ease-in-out;
        }

        .brand-name {
          font-size: 1.35rem;
          font-weight: 800;
          background: linear-gradient(135deg, #ffffff 0%, #a5b4fc 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          letter-spacing: -0.01em;
        }

        body.light-theme .brand-name {
          background: linear-gradient(135deg, #0f172a 0%, #4338ca 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
        }

        .sidebar-nav-item {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px 16px;
          background: transparent;
          border: none;
          color: var(--text-secondary);
          border-radius: var(--radius-md);
          font-size: 0.975rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          text-align: left;
          position: relative;
          width: 100%;
        }

        .sidebar-nav-item:hover {
          color: var(--text-primary);
          background: rgba(255, 255, 255, 0.03);
        }

        .sidebar-nav-item.active {
          color: #ffffff;
          background: rgba(99, 102, 241, 0.08);
          font-weight: 600;
        }

        .nav-item-icon {
          transition: transform 0.2s ease;
        }

        .sidebar-nav-item:hover .nav-item-icon {
          transform: scale(1.05);
        }

        .sidebar-nav-item.active .nav-item-icon {
          color: var(--primary);
          filter: drop-shadow(0 0 4px var(--primary-glow));
        }

        .active-indicator {
          position: absolute;
          left: 0;
          top: 25%;
          height: 50%;
          width: 4px;
          background: var(--primary);
          border-radius: 0 4px 4px 0;
          box-shadow: 0 0 10px var(--primary);
        }

        /* User Box section */
        .sidebar-user-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 16px 0;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          margin-bottom: 12px;
        }

        body.light-theme .sidebar-user-section {
          border-top: 1px solid rgba(0, 0, 0, 0.05);
        }

        .user-info-box {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .user-avatar-small {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: var(--primary);
          color: #ffffff;
          font-weight: 700;
          font-size: 0.85rem;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 6px var(--primary-glow);
        }

        .user-details {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .username-text {
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .user-role-text {
          font-size: 0.725rem;
          color: var(--text-muted);
        }

        .btn-logout {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 8px;
          background: rgba(239, 68, 68, 0.08);
          border: 1px solid rgba(239, 68, 68, 0.15);
          border-radius: var(--radius-md);
          color: var(--negative);
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-logout:hover {
          background: rgba(239, 68, 68, 0.15);
          border-color: rgba(239, 68, 68, 0.3);
        }

        .sidebar-footer {
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          padding-top: 16px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        body.light-theme .sidebar-footer {
          border-top: 1px solid rgba(0, 0, 0, 0.05);
        }

        .footer-title {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .footer-desc {
          font-size: 0.7rem;
          color: var(--text-muted);
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.8; }
        }

        @media (max-width: 1024px) {
          .sidebar-container {
            width: 80px;
            padding: 25px 12px;
            align-items: center;
          }

          .brand-name, .nav-item-label, .sidebar-footer, .sidebar-user-section span, .btn-logout span {
            display: none;
          }

          .sidebar-brand {
            margin-bottom: 30px;
            padding: 0;
          }

          .sidebar-nav-item {
            justify-content: center;
            padding: 12px;
          }
          
          .sidebar-user-section {
            align-items: center;
            width: 100%;
          }

          .user-info-box {
            justify-content: center;
          }

          .btn-logout {
            width: 36px;
            height: 36px;
            padding: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default Sidebar;
