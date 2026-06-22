import React, { useState, useRef } from 'react';
import { UploadCloud, FileSpreadsheet, Download, RefreshCw, AlertCircle, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';

const BulkUpload = ({ onUploadComplete }) => {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [results, setResults] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const fileInputRef = useRef(null);

  const itemsPerPage = 5;

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.name.endsWith('.csv')) {
        setFile(droppedFile);
        setError(null);
      } else {
        setError('Only CSV files are supported.');
      }
    }
  };

  const downloadTemplate = () => {
    const csvContent = "text\nI absolutely love this product! It works perfectly.\nIt is okay, nothing special but does the job.\nThis is the worst purchase I have ever made. Waste of money.\nHighly recommend this amazing service!\nPoor quality, it broke on the first day.";
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "sentiment_analysis_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError(null);
    setResults([]);
    setProgress(10);

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) return prev;
        return prev + Math.floor(Math.random() * 12) + 3;
      });
    }, 250);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('sentify_token');
      const response = await fetch('http://127.0.0.1:5000/api/bulk-predict', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Server error occurred during processing.');
      }

      setProgress(100);
      
      // Delay results display slightly so the user sees 100% completion
      setTimeout(() => {
        setResults(data.results || []);
        setCurrentPage(1);
        if (onUploadComplete) {
          onUploadComplete();
        }
      }, 400);

    } catch (err) {
      setError(err.message || 'Failed to process file. Ensure backend is running.');
    } finally {
      clearInterval(interval);
      // Wait for results delay to stop loading screen
      setTimeout(() => {
        setLoading(false);
      }, 450);
    }
  };

  const exportResults = (format) => {
    if (results.length === 0) return;

    let content, mimeType, filename;

    if (format === 'csv') {
      const headers = ['text', 'sentiment', 'confidence'];
      const csvRows = [headers.join(',')];
      results.forEach(row => {
        const textEscaped = `"${row.text.replace(/"/g, '""')}"`;
        csvRows.push([textEscaped, row.sentiment, row.confidence.toFixed(4)].join(','));
      });
      content = csvRows.join('\n');
      mimeType = 'text/csv;charset=utf-8;';
      filename = 'sentiment_results_export.csv';
    } else {
      content = JSON.stringify(results, null, 2);
      mimeType = 'application/json;charset=utf-8;';
      filename = 'sentiment_results_export.json';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalPages = Math.ceil(results.length / itemsPerPage);
  const indexOfLastResult = currentPage * itemsPerPage;
  const indexOfFirstResult = indexOfLastResult - itemsPerPage;
  const currentResults = results.slice(indexOfFirstResult, indexOfLastResult);

  return (
    <div className="upload-container animate-fade-in">
      <div className="page-header">
        <h1>Bulk Classifier</h1>
        <p>Analyze and tag reviews in batches by uploading structured CSV files</p>
      </div>

      <div className="grid-cols-1-2">
        {/* Upload Card */}
        <div className="glass-card upload-form-card">
          <h2>
            <UploadCloud size={20} className="icon-primary" />
            File Console
          </h2>

          <form onSubmit={handleUploadSubmit} className="upload-form">
            <div 
              className={`dropzone ${dragActive ? 'active' : ''} ${file ? 'has-file' : ''}`}
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".csv"
                onChange={handleFileChange}
                disabled={loading}
              />
              
              {file ? (
                <div className="file-info animate-fade-in">
                  <FileSpreadsheet size={40} className="file-icon" />
                  <span className="file-name">{file.name}</span>
                  <span className="file-size">{(file.size / 1024).toFixed(1)} KB</span>
                </div>
              ) : (
                <div className="dropzone-prompt">
                  <UploadCloud size={40} className="upload-prompt-icon" />
                  <p className="prompt-text">Drag and drop your review CSV file here, or <span>browse</span></p>
                  <p className="prompt-desc">Only CSV formats containing text are supported</p>
                </div>
              )}
            </div>

            {loading && (
              <div className="upload-progress-container animate-fade-in">
                <div className="progress-bar-labels">
                  <span>Evaluating NLP reviews...</span>
                  <span>{progress}%</span>
                </div>
                <div className="progress-bar-bg">
                  <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            <div className="uploader-footer">
              <button 
                type="button" 
                className="btn btn-secondary btn-sm" 
                onClick={downloadTemplate}
                disabled={loading}
              >
                <Download size={14} />
                Download Template
              </button>

              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={loading || !file}
              >
                {loading ? (
                  <>
                    <RefreshCw size={16} className="spinner" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    Run Batch Analysis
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

        {/* Results Preview Card */}
        <div className="glass-card results-preview-card">
          <div className="card-header-spaced">
            <h2>
              <FileSpreadsheet size={20} className="icon-primary" />
              Batch Results Preview
            </h2>
            {results.length > 0 && (
              <div className="export-actions">
                <button className="btn btn-secondary btn-sm" onClick={() => exportResults('csv')}>
                  Export CSV
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => exportResults('json')}>
                  Export JSON
                </button>
              </div>
            )}
          </div>

          {results.length > 0 ? (
            <div className="results-table-wrapper animate-fade-in">
              <div className="upload-success-alert">
                <CheckCircle2 size={16} className="success-check-icon" />
                <span>Successfully processed <strong>{results.length}</strong> rows.</span>
              </div>
              <table className="results-table">
                <thead>
                  <tr>
                    <th>Review Text</th>
                    <th>Sentiment</th>
                    <th>Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {currentResults.map((item, idx) => (
                    <tr key={idx}>
                      <td className="table-text-cell" title={item.text}>
                        {item.text.length > 80 ? `${item.text.substring(0, 80)}...` : item.text}
                      </td>
                      <td>
                        <span className={`badge badge-${item.sentiment}`}>
                          {item.sentiment}
                        </span>
                      </td>
                      <td className="table-conf-cell">
                        {(item.confidence * 100).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {totalPages > 1 && (
                <div className="table-pagination">
                  <span className="pagination-info">
                    Showing {indexOfFirstResult + 1}-{Math.min(indexOfLastResult, results.length)} of {results.length} rows
                  </span>
                  <div className="pagination-btns">
                    <button 
                      className="btn btn-secondary btn-sm"
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <span className="page-indicator">{currentPage} / {totalPages}</span>
                    <button 
                      className="btn btn-secondary btn-sm"
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="preview-placeholder animate-fade-in">
              <div className="empty-icon-container">
                <FileSpreadsheet size={36} className="placeholder-icon" />
              </div>
              <p className="placeholder-text">
                Your batch analysis preview is empty. Drag or select a CSV reviews file to execute NLP prediction.
              </p>
            </div>
          )}
        </div>
      </div>
      <style>{`
        .upload-progress-container {
          display: flex;
          flex-direction: column;
          gap: 8px;
          width: 100%;
          margin-top: 10px;
          padding: 0 10px;
        }

        .progress-bar-labels {
          display: flex;
          justify-content: space-between;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-secondary);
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
          transition: width 0.2s ease-out;
        }

        .upload-success-alert {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 16px;
          background: rgba(16, 185, 129, 0.08);
          border: 1px solid rgba(16, 185, 129, 0.2);
          border-radius: var(--radius-md);
          color: var(--positive);
          margin-bottom: 16px;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .success-check-icon {
          color: var(--positive);
          filter: drop-shadow(0 0 4px rgba(16, 185, 129, 0.3));
        }

        .preview-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
          flex: 1;
          min-height: 280px;
          color: var(--text-muted);
          text-align: center;
          padding: 20px;
        }

        .empty-icon-container {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--panel-border);
          border-radius: 50%;
          width: 72px;
          height: 72px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        body.light-theme .empty-icon-container {
          background: rgba(0, 0, 0, 0.02);
        }

        .placeholder-icon {
          color: var(--text-muted);
          opacity: 0.6;
        }

        .placeholder-text {
          max-width: 280px;
          font-size: 0.9rem;
          line-height: 1.5;
        }
      `}</style>
    </div>
  );
};

export default BulkUpload;
