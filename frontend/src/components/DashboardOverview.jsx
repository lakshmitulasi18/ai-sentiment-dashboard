import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell, Legend
} from 'recharts';
import { 
  Database, Smile, Frown, Activity, 
  Calendar, ArrowRight, MessageSquare, CloudLightning 
} from 'lucide-react';
import WordCloud from './WordCloud';

const DashboardOverview = ({ stats, loading, error, onNavigate }) => {
  const [lastUpdated, setLastUpdated] = useState('');

  useEffect(() => {
    if (stats) {
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }
  }, [stats]);
  if (loading) {
    return (
      <div className="loading-container glass-card animate-fade-in">
        <Activity size={32} className="spinner icon-primary" />
        <p>Loading analytical insights...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container glass-card animate-fade-in">
        <p className="error-text">Failed to fetch stats: {error}</p>
      </div>
    );
  }

  const {
    total_analyzed = 0,
    sentiment_distribution = { positive: 0, neutral: 0, negative: 0 },
    average_confidence = 0.0,
    trends = [],
    recent_activity = [],
    word_cloud = []
  } = stats || {};

  const total = total_analyzed;
  const posCount = sentiment_distribution.positive || 0;
  const neuCount = sentiment_distribution.neutral || 0;
  const negCount = sentiment_distribution.negative || 0;

  const posPct = total > 0 ? ((posCount / total) * 100).toFixed(1) : 0;
  const neuPct = total > 0 ? ((neuCount / total) * 100).toFixed(1) : 0;
  const negPct = total > 0 ? ((negCount / total) * 100).toFixed(1) : 0;

  const pieData = [
    { name: 'Positive', value: posCount, color: '#10b981' },
    { name: 'Neutral', value: neuCount, color: '#f59e0b' },
    { name: 'Negative', value: negCount, color: '#ef4444' }
  ].filter(d => d.value > 0);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="chart-tooltip glass-card">
          {label && <p className="tooltip-label">{label}</p>}
          {payload.map((item, idx) => (
            <p key={idx} style={{ color: item.color || item.payload.color }}>
              {item.name}: <span className="tooltip-value">{item.value}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="overview-container animate-fade-in">
      <div className="page-header-split">
        <div>
          <h1>Dashboard Insights</h1>
          <p>Real-time NLP sentiment breakdown and historic trend metrics</p>
        </div>
        {lastUpdated && (
          <div className="last-updated-badge animate-fade-in">
            <span className="bullet animate-pulse" />
            <span>Last Updated: {lastUpdated}</span>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid-cols-4">
        <div className="glass-card metric-card interactive">
          <div className="metric-icon-wrapper blue">
            <Database size={22} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Total Analyzed</span>
            <span className="metric-value">{total}</span>
          </div>
          <div className="card-accent blue" />
        </div>

        <div className="glass-card metric-card interactive">
          <div className="metric-icon-wrapper green">
            <Smile size={22} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Positive Reviews</span>
            <span className="metric-value">{posCount}</span>
            <span className="metric-subtext">{posPct}% of total</span>
          </div>
          <div className="card-accent green" />
        </div>

        <div className="glass-card metric-card interactive">
          <div className="metric-icon-wrapper yellow">
            <MessageSquare size={22} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Neutral Reviews</span>
            <span className="metric-value">{neuCount}</span>
            <span className="metric-subtext">{neuPct}% of total</span>
          </div>
          <div className="card-accent yellow" />
        </div>

        <div className="glass-card metric-card interactive">
          <div className="metric-icon-wrapper red">
            <Frown size={22} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Negative Reviews</span>
            <span className="metric-value">{negCount}</span>
            <span className="metric-subtext">{negPct}% of total</span>
          </div>
          <div className="card-accent red" />
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid-cols-3">
        {/* Pie Chart Card */}
        <div className="glass-card chart-card">
          <h3>Sentiment Distribution</h3>
          <div className="pie-chart-wrapper">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                    animationDuration={800}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" iconSize={8} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-chart">
                <Smile size={40} className="icon-muted" style={{ opacity: 0.6 }} />
                <p>No sentiment distribution data. Please analyze some customer reviews to populate the chart.</p>
                <button className="btn btn-secondary btn-sm" style={{ marginTop: '4px' }} onClick={() => onNavigate('analyze')}>
                  Analyze Now
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Volume Bar Chart Card */}
        <div className="glass-card chart-card">
          <h3>Sentiment Volume</h3>
          <div className="pie-chart-wrapper">
            {total > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={[
                  { name: 'Pos', count: posCount },
                  { name: 'Neu', count: neuCount },
                  { name: 'Neg', count: negCount }
                ]} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '0.8rem' }} />
                  <YAxis stroke="#6b7280" style={{ fontSize: '0.8rem' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" name="Reviews" radius={[4, 4, 0, 0]}>
                    <Cell fill="#10b981" />
                    <Cell fill="#f59e0b" />
                    <Cell fill="#ef4444" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-chart">
                <Smile size={40} className="icon-muted" style={{ opacity: 0.6 }} />
                <p>No volume data. Reviews you submit will generate volume metrics here.</p>
              </div>
            )}
          </div>
        </div>

        {/* Trend Area Chart Card */}
        <div className="glass-card chart-card">
          <h3>Sentiment Trends Over Time</h3>
          <div className="area-chart-wrapper">
            {trends.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="posColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="neuColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="negColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: '0.8rem' }} />
                  <YAxis stroke="#6b7280" style={{ fontSize: '0.8rem' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" iconSize={8} />
                  <Area type="monotone" dataKey="positive" name="Positive" stroke="#10b981" fillOpacity={1} fill="url(#posColor)" strokeWidth={2} />
                  <Area type="monotone" dataKey="neutral" name="Neutral" stroke="#f59e0b" fillOpacity={1} fill="url(#neuColor)" strokeWidth={2} />
                  <Area type="monotone" dataKey="negative" name="Negative" stroke="#ef4444" fillOpacity={1} fill="url(#negColor)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-chart">
                <Calendar size={40} className="icon-muted" style={{ opacity: 0.6 }} />
                <p>No historical timeline data. Keep tagging data points to view analysis trends over time.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Word Cloud + Confidence Metric */}
      <div className="grid-cols-2">
        {/* Word Cloud Card */}
        <div className="glass-card info-card wordcloud-card">
          <div className="info-card-header">
            <h3>Top Review Keywords</h3>
            <div className="badge badge-positive">Vocabulary Frequency</div>
          </div>
          <WordCloud words={word_cloud} />
        </div>

        {/* Confidence Card */}
        <div className="glass-card info-card">
          <div className="info-card-header">
            <h3>Model Classification Confidence</h3>
            <div className="badge badge-neutral">Average Confidence</div>
          </div>
          <div className="confidence-meter-container">
            <div className="confidence-large-val">
              {(average_confidence * 100).toFixed(1)}%
            </div>
            <p className="confidence-explanation">
              The model's average probability assignment for predictions. Higher confidence implies more distinct vocabulary matching in TF-IDF.
            </p>
            <div className="progress-bar-bg">
              <div 
                className="progress-bar-fill animate-width" 
                style={{ width: `${average_confidence * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Row 4: Recent Activity Table */}
      <div className="glass-card info-card recent-full-card">
        <div className="info-card-header">
          <h3>Recent Predictions</h3>
          <button className="btn-link" onClick={() => onNavigate('history')}>
            View Database Logs <ArrowRight size={14} />
          </button>
        </div>
        
        <div className="activity-list">
          {recent_activity.length > 0 ? (
            recent_activity.map((item) => (
              <div key={item.id} className="activity-item">
                <div className="activity-main">
                  <p className="activity-text" title={item.input_text}>
                    "{item.input_text.length > 100 ? `${item.input_text.substring(0, 100)}...` : item.input_text}"
                  </p>
                  <span className="activity-time">
                    {new Date(item.created_at + 'Z').toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
                <div className="activity-right-badges">
                  <span className="conf-subbadge">{(item.confidence_score * 100).toFixed(0)}% Sure</span>
                  <span className={`badge badge-${item.sentiment_label}`}>
                    {item.sentiment_label}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-activity">
              <Activity size={28} className="icon-muted" style={{ opacity: 0.6 }} />
              <p>Your recent prediction history is empty. Go ahead and classify some statements to see activity logs.</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .loading-container, .error-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
          height: 400px;
          text-align: center;
        }

        .icon-primary {
          color: var(--primary);
        }

        .icon-muted {
          color: var(--text-muted);
          opacity: 0.5;
        }

        .page-header {
          margin-bottom: 10px;
        }

        .metric-card {
          display: flex;
          align-items: center;
          gap: 20px;
          position: relative;
        }

        .metric-icon-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 50px;
          height: 50px;
          border-radius: var(--radius-md);
        }

        .metric-icon-wrapper.blue { background: rgba(59, 130, 246, 0.15); color: #3b82f6; }
        .metric-icon-wrapper.green { background: rgba(16, 185, 129, 0.15); color: var(--positive); }
        .metric-icon-wrapper.yellow { background: rgba(245, 158, 11, 0.15); color: var(--neutral); }
        .metric-icon-wrapper.red { background: rgba(239, 68, 68, 0.15); color: var(--negative); }

        .metric-info {
          display: flex;
          flex-direction: column;
        }

        .metric-label {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-secondary);
        }

        .metric-value {
          font-size: 1.75rem;
          font-weight: 800;
          color: #ffffff;
          line-height: 1.2;
          transition: color 0.3s ease;
        }

        body.light-theme .metric-value {
          color: var(--text-primary);
        }

        .metric-subtext {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 2px;
        }

        .card-accent {
          position: absolute;
          bottom: 0;
          left: 5%;
          width: 90%;
          height: 3px;
          border-radius: 3px 3px 0 0;
        }

        .card-accent.blue { background: #3b82f6; }
        .card-accent.green { background: var(--positive); }
        .card-accent.yellow { background: var(--neutral); }
        .card-accent.red { background: var(--negative); }

        .chart-card {
          display: flex;
          flex-direction: column;
          min-height: 340px;
        }

        .pie-chart-wrapper, .area-chart-wrapper {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 15px;
        }

        .empty-chart {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          text-align: center;
          max-width: 280px;
          padding: 20px;
        }

        .empty-chart p {
          font-size: 0.85rem;
          color: var(--text-muted);
          line-height: 1.45;
        }

        .chart-tooltip {
          padding: 10px 14px !important;
          background: var(--panel-bg) !important;
          border: 1px solid var(--panel-border) !important;
          font-size: 0.85rem;
        }

        .tooltip-label {
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 4px;
        }

        .tooltip-value {
          font-weight: 800;
          color: var(--text-primary);
        }

        .info-card {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 250px;
        }

        .info-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }

        .btn-link {
          background: transparent;
          border: none;
          color: var(--primary);
          font-weight: 600;
          font-size: 0.9rem;
          display: flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          transition: color 0.2s ease;
        }

        .btn-link:hover {
          color: #818cf8;
        }

        .confidence-meter-container {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .confidence-large-val {
          font-size: 2.5rem;
          font-weight: 800;
          color: var(--text-primary);
        }

        .confidence-explanation {
          font-size: 0.875rem;
        }

        .progress-bar-bg {
          background: rgba(255, 255, 255, 0.05);
          height: 6px;
          border-radius: 9999px;
          width: 100%;
          overflow: hidden;
        }

        body.light-theme .progress-bar-bg {
          background: rgba(0, 0, 0, 0.05);
        }

        .progress-bar-fill {
          background: var(--primary-gradient);
          height: 100%;
          border-radius: 9999px;
          box-shadow: 0 0 8px rgba(99, 102, 241, 0.5);
          transition: width 0.8s ease-in-out;
        }

        .recent-full-card {
          min-height: 240px;
          justify-content: flex-start;
        }

        .activity-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          max-height: 240px;
          overflow-y: auto;
          padding-right: 4px;
        }

        .activity-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 12px 16px;
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid rgba(255, 255, 255, 0.03);
          border-radius: var(--radius-md);
        }

        body.light-theme .activity-item {
          background: rgba(0, 0, 0, 0.01);
          border: 1px solid rgba(0, 0, 0, 0.03);
        }

        .activity-main {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-width: 0;
        }

        .activity-text {
          font-size: 0.875rem;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .activity-time {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 2px;
        }

        .activity-right-badges {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .conf-subbadge {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-muted);
        }

        .empty-activity {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          height: 120px;
          color: var(--text-muted);
          font-size: 0.85rem;
          text-align: center;
          max-width: 360px;
          margin: 0 auto;
        }

        .page-header-split {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: 10px;
          width: 100%;
        }

        .last-updated-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--panel-border);
          border-radius: 9999px;
          font-size: 0.8rem;
          color: var(--text-secondary);
          font-weight: 500;
        }

        body.light-theme .last-updated-badge {
          background: rgba(0, 0, 0, 0.02);
        }

        .last-updated-badge .bullet {
          width: 6px;
          height: 6px;
          background: var(--positive);
          border-radius: 50%;
          box-shadow: 0 0 8px var(--positive);
        }
      `}</style>
    </div>
  );
};

export default DashboardOverview;
