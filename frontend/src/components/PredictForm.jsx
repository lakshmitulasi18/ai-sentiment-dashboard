import React, { useState } from 'react';
import { Send, RefreshCw, Smile, Frown, Meh, MessageSquare, AlertCircle, Sparkles } from 'lucide-react';

const PredictForm = ({ onPredictionComplete }) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const token = localStorage.getItem('sentify_token');
      const response = await fetch('http://127.0.0.1:5000/api/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text: text.trim() })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze text.');
      }

      setResult(data);
      if (onPredictionComplete) {
        onPredictionComplete();
      }
    } catch (err) {
      setError(err.message || 'Failed to analyze text. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setText('');
    setResult(null);
    setError(null);
  };

  const getEmojiIcon = (sentiment) => {
    switch (sentiment) {
      case 'positive':
        return <Smile size={42} className="icon-pos heartbeat" />;
      case 'negative':
        return <Frown size={42} className="icon-neg shake" />;
      default:
        return <Meh size={42} className="icon-neu pulse-slow" />;
    }
  };

  // Helper to get gauge style
  const getGaugeStyle = (confidence, sentiment) => {
    const angle = confidence * 180; // half circle gauge
    let color = 'var(--primary)';
    if (sentiment === 'positive') color = 'var(--positive)';
    if (sentiment === 'negative') color = 'var(--negative)';
    if (sentiment === 'neutral') color = 'var(--neutral)';
    
    return {
      background: `conic-gradient(from -90deg, ${color} 0deg, ${color} ${angle}deg, rgba(255,255,255,0.05) ${angle}deg, rgba(255,255,255,0.05) 180deg)`
    };
  };

  return (
    <div className="predict-container animate-fade-in">
      <div className="page-header">
        <h1>Sentiment Classifier</h1>
        <p>Evaluate customer feedback, reviews, or social posts and view immediate predictions</p>
      </div>

      <div className="grid-cols-1-2">
        {/* Input Card */}
        <div className="glass-card form-panel">
          <h2>
            <MessageSquare size={20} className="icon-primary" />
            Evaluation Console
          </h2>
          <form onSubmit={handleSubmit} className="predict-form">
            <div className="form-group">
              <label htmlFor="raw-text">Input Review Text</label>
              <textarea
                id="raw-text"
                rows={6}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste customer comments, survey feedback, or tweets to process..."
                maxLength={1000}
                disabled={loading}
              />
              <div className="textarea-footer">
                <span className="char-count">{text.length}/1000 characters</span>
              </div>
            </div>

            <div className="form-actions">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={handleReset}
                disabled={loading || (!text && !result)}
              >
                <RefreshCw size={16} />
                Clear
              </button>
              
              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={loading || !text.trim()}
              >
                {loading ? (
                  <>
                    <RefreshCw size={16} className="spinner" />
                    Processing NLP...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Classify Sentiment
                  </>
                )}
              </button>
            </div>
          </form>

          {error && (
            <div className="error-banner">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Results Card with Gauge */}
        <div className="glass-card result-panel">
          <h2>
            <Sparkles size={20} className="icon-primary" />
            Classification Breakdown
          </h2>

          {result ? (
            <div className="result-display animate-fade-in">
              <div className="result-header">
                <div className="sentiment-indicator">
                  {getEmojiIcon(result.sentiment)}
                  <div>
                    <span className="result-label">Predicted Sentiment</span>
                    <span className={`badge badge-${result.sentiment} sentiment-badge`}>
                      {result.sentiment}
                    </span>
                  </div>
                </div>
                <div className="confidence-badge-wrapper">
                  <span className="confidence-pct">
                    {(result.confidence * 100).toFixed(1)}%
                  </span>
                  <span className="confidence-label">Confidence</span>
                </div>
              </div>

              <div className="confidence-meter-visual">
                <div className="meter-header">
                  <span>Probability distribution scale</span>
                  <span>Sureness</span>
                </div>
                <div className="meter-track">
                  <div 
                    className={`meter-fill ${result.sentiment}`}
                    style={{ width: `${result.confidence * 100}%` }}
                  />
                </div>
              </div>

              <div className="result-quote">
                <p className="quote-label">Evaluated Raw Text:</p>
                <blockquote className="quote-text">
                  "{result.text}"
                </blockquote>
              </div>
            </div>
          ) : (
            <div className="result-placeholder">
              <div className="placeholder-art">
                <div className="circle animate-pulse" />
                <Send size={40} className="placeholder-icon" />
              </div>
              <p className="placeholder-text">
                Submit reviews on the left console to trigger the scikit-learn Logistic Regression engine.
              </p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .predict-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .predict-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .textarea-footer {
          display: flex;
          justify-content: flex-end;
          font-size: 0.8rem;
          color: var(--text-muted);
          margin-top: 4px;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }

        .error-banner {
          margin-top: 16px;
          padding: 12px 16px;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: var(--radius-md);
          color: var(--negative);
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.9rem;
        }

        /* Results with gauge */
        .result-panel {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .result-display {
          display: flex;
          flex-direction: column;
          gap: 24px;
          flex: 1;
          justify-content: center;
        }

        .result-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        body.light-theme .result-header {
          border-bottom: 1px solid rgba(0, 0, 0, 0.05);
        }

        .sentiment-indicator {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .sentiment-indicator div {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .result-label {
          font-size: 0.75rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          font-weight: 600;
        }

        .sentiment-badge {
          font-size: 0.85rem;
          padding: 4px 12px;
          width: fit-content;
        }

        .confidence-badge-wrapper {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
        }

        .confidence-pct {
          font-size: 1.75rem;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1.1;
        }

        .confidence-label {
          font-size: 0.75rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          font-weight: 600;
        }

        .confidence-meter-visual {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .meter-header {
          display: flex;
          justify-content: space-between;
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .meter-track {
          height: 8px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 999px;
          overflow: hidden;
          width: 100%;
        }

        body.light-theme .meter-track {
          background: rgba(0, 0, 0, 0.05);
        }

        .meter-fill {
          height: 100%;
          border-radius: 999px;
          transition: width 1s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .meter-fill.positive {
          background: var(--positive);
          box-shadow: 0 0 12px rgba(16, 185, 129, 0.3);
        }

        .meter-fill.negative {
          background: var(--negative);
          box-shadow: 0 0 12px rgba(239, 68, 68, 0.3);
        }

        .meter-fill.neutral {
          background: var(--neutral);
          box-shadow: 0 0 12px rgba(245, 158, 11, 0.3);
        }

        /* Animations */
        .heartbeat {
          color: var(--positive);
          animation: heart 1.5s infinite ease-in-out;
          filter: drop-shadow(0 0 10px rgba(16, 185, 129, 0.3));
        }

        .shake {
          color: var(--negative);
          animation: shk 0.5s infinite ease-in-out;
          filter: drop-shadow(0 0 10px rgba(239, 68, 68, 0.3));
        }

        .pulse-slow {
          color: var(--neutral);
          animation: pls 2.5s infinite ease-in-out;
          filter: drop-shadow(0 0 10px rgba(245, 158, 11, 0.3));
        }

        @keyframes heart {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }

        @keyframes shk {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(3deg); }
          75% { transform: rotate(-3deg); }
        }

        @keyframes pls {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.05); opacity: 1; }
        }

        .result-quote {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: var(--radius-md);
          padding: 16px;
        }

        .quote-label {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-muted);
          margin-bottom: 6px;
        }

        .quote-text {
          font-size: 0.95rem;
          font-style: italic;
          color: var(--text-primary);
        }

        .result-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
          flex: 1;
          min-height: 250px;
          color: var(--text-muted);
          text-align: center;
        }

        .placeholder-art {
          position: relative;
          width: 80px;
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .placeholder-art .circle {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: rgba(99, 102, 241, 0.03);
          border: 1px dashed rgba(99, 102, 241, 0.15);
        }

        .placeholder-icon {
          color: var(--text-muted);
          opacity: 0.4;
        }

        .placeholder-text {
          max-width: 250px;
          font-size: 0.9rem;
        }
      `}</style>
    </div>
  );
};

export default PredictForm;
