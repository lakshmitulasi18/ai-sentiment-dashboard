import React, { useState, useEffect } from 'react';
import { Search, Trash2, Calendar, Database, ChevronLeft, ChevronRight, Activity, HelpCircle, Download, AlertCircle } from 'lucide-react';

const HistoryTable = ({ onHistoryChanged }) => {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Filter and sorting states
  const [search, setSearch] = useState('');
  const [sentiment, setSentiment] = useState('');
  const [source, setSource] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const limit = 10;

  // Confirm wipe DB dialog
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);

  // Individual record delete dialog
  const [deletingId, setDeletingId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('sentify_token');
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        sort_by: sortBy,
        sort_dir: sortDir
      });

      if (search.trim()) queryParams.append('q', search.trim());
      if (sentiment) queryParams.append('sentiment', sentiment);
      if (source) queryParams.append('source', source);

      const response = await fetch(`http://127.0.0.1:5000/api/history?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Authentication expired. Please log in.');
        }
        throw new Error('Failed to retrieve history logs.');
      }
      const result = await response.json();
      setData(result.data || []);
      setTotal(result.total || 0);
    } catch (err) {
      setError(err.message || 'Error occurred while loading history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [search, sentiment, source]);

  useEffect(() => {
    fetchHistory();
  }, [page, search, sentiment, source, sortBy, sortDir]);

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortDir('desc');
    }
    setPage(1);
  };

  const getSortIndicator = (column) => {
    if (sortBy !== column) return '';
    return sortDir === 'asc' ? ' ▲' : ' ▼';
  };

  const handleDeleteRecord = async (recordId) => {
    setDeleting(true);
    try {
      const token = localStorage.getItem('sentify_token');
      const response = await fetch(`http://127.0.0.1:5000/api/history/${recordId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete the selected record.');
      }

      setDeletingId(null);
      // Refresh current table page
      fetchHistory();
      if (onHistoryChanged) {
        onHistoryChanged(); // Update stats
      }
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
    } finally {
      setDeleting(false);
    }
  };

  const handleClearHistory = async () => {
    setClearing(true);
    try {
      const token = localStorage.getItem('sentify_token');
      const response = await fetch('http://127.0.0.1:5000/api/clear-history', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) {
        throw new Error('Could not wipe history tables.');
      }
      setData([]);
      setTotal(0);
      setPage(1);
      setShowConfirmClear(false);
      
      if (onHistoryChanged) {
        onHistoryChanged();
      }
    } catch (err) {
      alert(`Wipe failed: ${err.message}`);
    } finally {
      setClearing(false);
    }
  };

  // Export current queried logs to CSV
  const handleExportCSV = () => {
    if (data.length === 0) return;

    // Headers
    const headers = ['ID', 'Input Review Text', 'Sentiment Tag', 'Confidence Score', 'Source', 'Logged At'];
    const rows = [headers.join(',')];

    data.forEach(item => {
      const textEscaped = `"${item.input_text.replace(/"/g, '""')}"`;
      rows.push([
        item.id,
        textEscaped,
        item.sentiment_label,
        item.confidence_score.toFixed(4),
        item.source_type,
        item.created_at
      ].join(','));
    });

    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `sentify_history_export_page_${page}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="history-container animate-fade-in">
      <div className="page-header-split">
        <div>
          <h1>Database Logs</h1>
          <p>Query, analyze, delete, and inspect past classifications scoped to your account</p>
        </div>
        <div className="header-actions-group">
          {data.length > 0 && (
            <button className="btn btn-secondary" onClick={handleExportCSV}>
              <Download size={16} />
              Export CSV
            </button>
          )}
          {total > 0 && (
            <button 
              className="btn btn-danger" 
              onClick={() => setShowConfirmClear(true)}
              disabled={loading || clearing}
            >
              <Trash2 size={16} />
              Wipe Logs
            </button>
          )}
        </div>
      </div>

      {/* Filters and Search */}
      <div className="glass-card filter-card">
        <div className="filter-grid">
          <div className="form-group search-group">
            <label htmlFor="search-input">Search Logs</label>
            <div className="search-input-wrapper">
              <Search size={18} className="search-icon" />
              <input
                id="search-input"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Type keywords to filter..."
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="sentiment-filter">Sentiment</label>
            <select
              id="sentiment-filter"
              value={sentiment}
              onChange={(e) => setSentiment(e.target.value)}
            >
              <option value="">All Sentiments</option>
              <option value="positive">Positive</option>
              <option value="neutral">Neutral</option>
              <option value="negative">Negative</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="source-filter">Source Type</label>
            <select
              id="source-filter"
              value={source}
              onChange={(e) => setSource(e.target.value)}
            >
              <option value="">All Sources</option>
              <option value="manual">Manual Entry</option>
              <option value="csv">CSV Batch Upload</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid Logs Table */}
      <div className="glass-card table-card">
        {loading && data.length === 0 ? (
          <div className="table-loader">
            <Activity size={32} className="spinner icon-primary" />
            <p>Loading database entries...</p>
          </div>
        ) : error ? (
          <div className="table-error text-danger">
            <AlertCircle size={32} />
            <p>{error}</p>
            <button className="btn btn-secondary btn-sm" onClick={fetchHistory}>
              Retry Query
            </button>
          </div>
        ) : data.length > 0 ? (
          <div className="history-table-wrapper">
            <table className="history-table">
              <thead>
                <tr>
                  <th className="sortable-header" onClick={() => handleSort('id')}>ID{getSortIndicator('id')}</th>
                  <th>Review Input</th>
                  <th className="sortable-header" onClick={() => handleSort('sentiment')}>Sentiment{getSortIndicator('sentiment')}</th>
                  <th className="sortable-header" onClick={() => handleSort('confidence')}>Confidence{getSortIndicator('confidence')}</th>
                  <th>Source</th>
                  <th className="sortable-header" onClick={() => handleSort('date')}>Logged At{getSortIndicator('date')}</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item) => (
                  <tr key={item.id}>
                    <td className="table-id-cell">#{item.id}</td>
                    <td className="table-text-cell-long" title={item.input_text}>
                      {item.input_text}
                    </td>
                    <td>
                      <span className={`badge badge-${item.sentiment_label}`}>
                        {item.sentiment_label}
                      </span>
                    </td>
                    <td className="table-conf-cell">
                      {(item.confidence_score * 100).toFixed(1)}%
                    </td>
                    <td>
                      <span className={`badge-source ${item.source_type}`}>
                        {item.source_type === 'csv' ? 'CSV file' : 'Manual'}
                      </span>
                    </td>
                    <td className="table-date-cell">
                      <span className="date-display">
                        <Calendar size={12} />
                        {new Date(item.created_at + 'Z').toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button 
                        className="btn-trash-action"
                        onClick={() => setDeletingId(item.id)}
                        title="Delete record"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="table-pagination">
                <span className="pagination-info">
                  Showing {(page - 1) * limit + 1}-{Math.min(page * limit, total)} of {total} entries
                </span>
                <div className="pagination-btns">
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                    disabled={page === 1}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="page-indicator">{page} / {totalPages}</span>
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={page === totalPages}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="table-empty animate-fade-in">
            <div className="empty-icon-container">
              <Database size={44} className="icon-muted" style={{ opacity: 0.6 }} />
            </div>
            <h3>No Records Found</h3>
            <p>
              {search || sentiment || source 
                ? "No logs match your current search filters. Try adjusting your query or filters." 
                : "No reviews have been processed yet. Perform single text or bulk analysis to populate your database."}
            </p>
          </div>
        )}
      </div>

      {/* Delete Record Confirmation Modal */}
      {deletingId !== null && (
        <div className="modal-backdrop">
          <div className="modal-content glass-card animate-fade-in">
            <HelpCircle size={40} className="modal-icon text-danger" />
            <h3>Delete Log?</h3>
            <p>
              This will permanently remove this record from your history table.
            </p>
            <div className="modal-actions">
              <button 
                className="btn btn-secondary" 
                onClick={() => setDeletingId(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button 
                className="btn btn-danger" 
                onClick={() => handleDeleteRecord(deletingId)}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Wipe DB Confirmation Modal */}
      {showConfirmClear && (
        <div className="modal-backdrop">
          <div className="modal-content glass-card animate-fade-in">
            <HelpCircle size={40} className="modal-icon text-danger" />
            <h3>Clear All History?</h3>
            <p>
              This will permanently delete all sentiment analysis records from the SQLite database. This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowConfirmClear(false)}
                disabled={clearing}
              >
                Cancel
              </button>
              <button 
                className="btn btn-danger" 
                onClick={handleClearHistory}
                disabled={clearing}
              >
                {clearing ? 'Wiping DB...' : 'Yes, Delete All'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .history-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .page-header-split {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }

        .header-actions-group {
          display: flex;
          gap: 10px;
        }

        .filter-card {
          padding: 20px;
        }

        .filter-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
        }

        @media (min-width: 768px) {
          .filter-grid {
            grid-template-columns: 2fr 1fr 1fr;
          }
        }

        .search-group {
          position: relative;
        }

        .search-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .search-icon {
          position: absolute;
          left: 16px;
          color: var(--text-muted);
        }

        .search-input-wrapper input {
          padding-left: 44px;
        }

        .table-card {
          padding: 0;
          overflow: hidden;
          min-height: 300px;
          display: flex;
          flex-direction: column;
        }

        .history-table-wrapper {
          width: 100%;
          overflow-x: auto;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .history-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.925rem;
        }

        .history-table th, .history-table td {
          padding: 16px 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .history-table th {
          background: rgba(255, 255, 255, 0.015);
          color: var(--text-secondary);
          font-weight: 600;
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }

        .history-table tbody tr:hover {
          background: rgba(255, 255, 255, 0.01);
        }

        .table-id-cell {
          font-family: monospace;
          color: var(--text-muted);
          font-weight: 600;
        }

        .table-text-cell-long {
          color: var(--text-primary);
          max-width: 280px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .badge-source {
          display: inline-flex;
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: capitalize;
        }

        .badge-source.manual {
          background: rgba(255, 255, 255, 0.06);
          color: var(--text-secondary);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .badge-source.csv {
          background: rgba(99, 102, 241, 0.1);
          color: #a5b4fc;
          border: 1px solid rgba(99, 102, 241, 0.2);
        }

        .table-date-cell {
          white-space: nowrap;
        }

        .date-display {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--text-secondary);
          font-size: 0.85rem;
        }

        .btn-trash-action {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          transition: color 0.2s ease, transform 0.2s ease;
          padding: 4px;
        }

        .btn-trash-action:hover {
          color: var(--negative);
          transform: scale(1.15);
        }

        .table-loader, .table-error, .table-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
          padding: 60px 20px;
          text-align: center;
          flex: 1;
        }

        .table-loader p, .table-empty p {
          color: var(--text-muted);
          font-size: 0.95rem;
          max-width: 320px;
          line-height: 1.5;
        }

        .empty-icon-container {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--panel-border);
          border-radius: 50%;
          width: 80px;
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          margin-bottom: 4px;
        }

        body.light-theme .empty-icon-container {
          background: rgba(0, 0, 0, 0.02);
        }

        .text-danger {
          color: var(--negative);
        }

        .modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .modal-content {
          max-width: 400px;
          width: 90%;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          padding: 30px;
          background: rgba(17, 24, 39, 0.95);
        }

        .modal-icon {
          filter: drop-shadow(0 0 10px rgba(239, 68, 68, 0.2));
        }

        .modal-actions {
          display: flex;
          gap: 12px;
          width: 100%;
          margin-top: 10px;
        }

        .modal-actions button {
          flex: 1;
        }

        .sortable-header {
          cursor: pointer;
          user-select: none;
          transition: background 0.2s, color 0.2s;
        }

        .sortable-header:hover {
          color: var(--primary) !important;
          background: rgba(255, 255, 255, 0.04) !important;
        }

        body.light-theme .sortable-header:hover {
          background: rgba(99, 102, 241, 0.05) !important;
        }
      `}</style>
    </div>
  );
};

export default HistoryTable;
