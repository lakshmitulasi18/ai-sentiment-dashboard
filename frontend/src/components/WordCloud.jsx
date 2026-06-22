import React from 'react';

const WordCloud = ({ words = [] }) => {
  if (words.length === 0) {
    return (
      <div className="wordcloud-empty">
        <p>Analyze text to generate word frequencies.</p>
      </div>
    );
  }

  // Find range to normalize sizes
  const values = words.map(w => w.value);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;

  // Curated premium color shades for words
  const colors = [
    '#6366f1', // Indigo
    '#8b5cf6', // Violet
    '#a78bfa', // Light purple
    '#818cf8', // Slate blue
    '#3b82f6', // Blue
    '#10b981', // Emerald
    '#14b8a6', // Teal
    '#f59e0b', // Amber
  ];

  return (
    <div className="wordcloud-wrapper">
      <div className="wordcloud-cloud">
        {words.map((word, idx) => {
          // Normalize font sizes between 0.8rem and 2.2rem
          const normalized = (word.value - min) / range;
          const fontSize = 0.85 + normalized * 1.4; // rem
          const color = colors[idx % colors.length];
          const opacity = 0.6 + normalized * 0.4;

          return (
            <span
              key={idx}
              className="wordcloud-item animate-fade-in"
              style={{
                fontSize: `${fontSize}rem`,
                color,
                opacity,
                fontWeight: normalized > 0.6 ? '700' : normalized > 0.3 ? '600' : '400'
              }}
              title={`Frequency: ${word.value}`}
            >
              {word.text}
              <span className="wordcloud-tooltip">{word.value}</span>
            </span>
          );
        })}
      </div>

      <style>{`
        .wordcloud-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          min-height: 200px;
          padding: 10px;
        }

        .wordcloud-cloud {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 12px 18px;
          max-width: 90%;
        }

        .wordcloud-item {
          display: inline-block;
          position: relative;
          cursor: pointer;
          transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275), 
                      filter 0.2s ease, 
                      opacity 0.2s ease;
          user-select: none;
          padding: 2px 4px;
        }

        .wordcloud-item:hover {
          transform: scale(1.15) translateY(-2px);
          filter: drop-shadow(0 0 8px rgba(255, 255, 255, 0.1));
          opacity: 1 !important;
          z-index: 10;
        }

        /* Micro tooltip */
        .wordcloud-tooltip {
          position: absolute;
          bottom: 100%;
          left: 50%;
          transform: translateX(-50%) translateY(4px);
          background: rgba(15, 23, 42, 0.95);
          border: 1px solid var(--panel-border);
          color: #ffffff;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 0.65rem;
          font-weight: 700;
          pointer-events: none;
          opacity: 0;
          transition: opacity 0.15s ease, transform 0.15s ease;
        }

        .wordcloud-item:hover .wordcloud-tooltip {
          opacity: 1;
          transform: translateX(-50%) translateY(-4px);
        }

        .wordcloud-empty {
          color: var(--text-muted);
          font-size: 0.9rem;
          text-align: center;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 180px;
        }
      `}</style>
    </div>
  );
};

export default WordCloud;
