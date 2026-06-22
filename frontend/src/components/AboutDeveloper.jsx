import React from 'react';
import { User, Mail, Globe, Code, ShieldCheck, Sparkles, BookOpen } from 'lucide-react';

const GithubIcon = ({ size = 14 }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const LinkedinIcon = ({ size = 14 }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const AboutDeveloper = () => {
  const features = [
    { title: 'NLP ML Engine', desc: 'Predicts emotional tags using TF-IDF bigrams and a trained Logistic Regression model.' },
    { title: 'Relational SQLite', desc: 'Stores queries and associates them with secure user accounts for private logs.' },
    { title: 'JWT Authentication', desc: 'Generates secure tokens valid for 24 hours, ensuring database session integrity.' },
    { title: 'Visual Analytics', desc: 'Renders animated time trends, distributions, and custom vocabulary word clouds.' },
    { title: 'Bi-Theme UI', desc: 'Supports responsive Light and Dark themes managed via root variable overrides.' },
    { title: 'Export & Wipe', desc: 'Allows exporting filtered data to CSV/JSON and wiping log history per user account.' }
  ];

  const stack = [
    { name: 'Vite React', type: 'Frontend' },
    { name: 'Recharts', type: 'Frontend' },
    { name: 'Lucide Icons', type: 'Frontend' },
    { name: 'Python Flask', type: 'Backend' },
    { name: 'PyJWT', type: 'Backend' },
    { name: 'Pandas', type: 'Backend' },
    { name: 'Scikit-Learn', type: 'ML Library' },
    { name: 'SQLite3', type: 'Database' }
  ];

  return (
    <div className="developer-container animate-fade-in">
      <div className="page-header">
        <h1>About the Developer</h1>
        <p>Project credentials, technical architecture, and system specifications</p>
      </div>

      <div className="grid-cols-1-2">
        {/* Profile Card */}
        <div className="glass-card profile-card">
          <div className="profile-header">
            <div className="avatar-wrapper">
              <User size={48} className="avatar-icon" />
            </div>
            <div>
              <h2>Lakshmi Tulasi</h2>
              <p className="profile-title">Full Stack Developer & ML Engineer</p>
            </div>
          </div>

          <div className="profile-details">
            <div className="detail-item">
              <BookOpen size={16} className="detail-icon" />
              <span>Project: AI Sentiment Analysis Dashboard</span>
            </div>
            <div className="detail-item">
              <Code size={16} className="detail-icon" />
              <span>Scope: College Project / Internship Portfolio</span>
            </div>
            <div className="detail-item">
              <Mail size={16} className="detail-icon" />
              <span>Contact: lakshmi.tulasi.workspace@gmail.com</span>
            </div>
            <div className="detail-item">
              <Globe size={16} className="detail-icon" />
              <span>Workspace: Local Academic Sandbox</span>
            </div>
          </div>

          <div className="profile-bio">
            <p>
              I built Sentify AI as a demonstration of linking modern interactive web frontends (React) with lightweight, scalable APIs (Flask) and functional Machine Learning workflows (scikit-learn).
            </p>
          </div>

          <div className="profile-social-links">
            <a href="https://github.com/lakshmi-tulasi" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm social-btn">
              <GithubIcon size={14} /> GitHub
            </a>
            <a href="https://linkedin.com/in/lakshmi-tulasi" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm social-btn">
              <LinkedinIcon size={14} /> LinkedIn
            </a>
          </div>
        </div>

        {/* Tech Stack and Features Panel */}
        <div className="features-stack-wrapper">
          {/* Features Card */}
          <div className="glass-card features-card">
            <h3>System Specifications</h3>
            <div className="features-grid">
              {features.map((f, idx) => (
                <div key={idx} className="feat-item">
                  <ShieldCheck size={18} className="feat-icon" />
                  <div>
                    <h4>{f.title}</h4>
                    <p>{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tech Stack Card */}
          <div className="glass-card stack-card">
            <h3>Technology Matrix</h3>
            <div className="stack-tags-container">
              {stack.map((item, idx) => (
                <div key={idx} className="stack-tag">
                  <span className="tag-name">{item.name}</span>
                  <span className={`tag-type ${item.type.toLowerCase().replace(' ', '-')}`}>
                    {item.type}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .developer-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        /* Profile Card styles */
        .profile-card {
          display: flex;
          flex-direction: column;
          gap: 24px;
          justify-content: space-between;
        }

        .profile-header {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .avatar-wrapper {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: rgba(99, 102, 241, 0.1);
          border: 2px solid var(--panel-border);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--primary);
          box-shadow: 0 0 16px var(--primary-glow);
        }

        .profile-title {
          font-size: 0.95rem;
          color: var(--primary);
          font-weight: 600;
        }

        .profile-details {
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 16px 0;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .detail-item {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 0.925rem;
          color: var(--text-secondary);
        }

        .detail-icon {
          color: var(--primary);
        }

        .profile-bio {
          font-size: 0.95rem;
        }

        .profile-footer-tag {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.8rem;
          color: var(--text-muted);
          margin-top: 10px;
        }

        .heart-icon {
          color: var(--negative);
        }

        /* Features & Stack Panel */
        .features-stack-wrapper {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .features-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
          margin-top: 15px;
        }

        @media (min-width: 600px) {
          .features-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        .feat-item {
          display: flex;
          gap: 12px;
        }

        .feat-icon {
          color: var(--positive);
          flex-shrink: 0;
          margin-top: 2px;
        }

        .feat-item h4 {
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 4px;
        }

        .feat-item p {
          font-size: 0.775rem;
          color: var(--text-secondary);
          line-height: 1.4;
        }

        .stack-tags-container {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 15px;
        }

        .stack-tag {
          display: flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--panel-border);
          border-radius: 6px;
          font-size: 0.8rem;
          overflow: hidden;
        }

        .tag-name {
          padding: 4px 10px;
          color: var(--text-primary);
          font-weight: 500;
        }

        .tag-type {
          padding: 4px 8px;
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .tag-type.frontend { background: rgba(59, 130, 246, 0.15); color: #3b82f6; }
        .tag-type.backend { background: rgba(139, 92, 246, 0.15); color: #8b5cf6; }
        .tag-type.ml-library { background: rgba(16, 185, 129, 0.15); color: var(--positive); }
        .tag-type.database { background: rgba(245, 158, 11, 0.15); color: var(--neutral); }

        .profile-social-links {
          display: flex;
          gap: 12px;
          margin-top: 15px;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          padding-top: 20px;
        }

        body.light-theme .profile-social-links {
          border-top: 1px solid rgba(0, 0, 0, 0.05);
        }

        .social-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          font-size: 0.85rem;
        }
      `}</style>
    </div>
  );
};

export default AboutDeveloper;
