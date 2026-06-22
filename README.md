# Sentify AI: Sentiment Analysis Dashboard

Sentify AI is a full-stack, responsive web application that detects the emotional sentiment of user reviews, customer feedback, tweets, and comments. It features single-text prediction, CSV batch file processing, database-backed history logging (using SQLite), and dynamic trend analytics via an interactive React frontend dashboard.

---

## 🌟 Key Features
- **Live Classifier**: Immediate sentiment classification (Positive, Neutral, Negative) and probability-based confidence meter.
- **Batch CSV Upload**: Upload lists of reviews, run concurrent analyses, view pagination previews, and export results in CSV or JSON.
- **Interactive Visualizations**: Beautiful donut charts for sentiment distribution and area charts tracking sentiment trends over time.
- **Database Logs**: Searchable, filterable, and paginated log list of all past analysis records with a database wipe function.
- **Robust ML Pipeline**: Built-in script using `scikit-learn` to train a TF-IDF Vectorizer + Logistic Regression classification model.

---

## 🛠️ Tech Stack
- **Frontend**: React (Vite), Recharts (data visualization), Lucide-React (vector icons)
- **Backend**: Python, Flask, Flask-CORS, Pandas (CSV processing)
- **Database**: SQLite3 (Standard relational SQL storage)
- **Machine Learning**: Scikit-Learn (TF-IDF Vectorizer, Logistic Regression Classifier)

---

## 📈 System Architecture
```mermaid
graph TD
    User([User Interface]) -->|1. Type text / Upload CSV| React[React Frontend]
    React -->|2. HTTP Request POST| Flask[Flask API Server]
    Flask -->|3. Load Model & Classify| ML[Logistic Regression Classifier]
    ML -->|4. Generate Prediction| Flask
    Flask -->|5. Insert Log Record| DB[(SQLite Database)]
    Flask -->|6. JSON Response| React
    React -->|7. Render Visualizations| User
```

---

## 🚀 Installation & Setup

### Prerequisites
- **Python 3.10+**
- **Node.js 18+ & npm**

### 1. Set Up the Backend
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the training script to initialize the model (`model.pkl` and `vectorizer.pkl`):
   ```bash
   python train_model.py
   ```
4. Start the Flask application:
   ```bash
   python app.py
   ```
   *The backend server will run on `http://127.0.0.1:5000`.*

### 2. Set Up the Frontend
1. Open a separate terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the npm packages:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   *The frontend dashboard will run on `http://localhost:5173` (or next available port).*

---

## 📊 Database Schema (SQLite)
The database logs are stored locally in `backend/sentiment.db` inside a table defined as follows:

```sql
CREATE TABLE sentiment_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    input_text TEXT NOT NULL,
    sentiment_label TEXT NOT NULL,  -- 'positive', 'neutral', 'negative'
    confidence_score REAL NOT NULL, -- Float [0.0 - 1.0]
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    source_type TEXT DEFAULT 'manual' -- 'manual' or 'csv'
);
```

---

## 📄 CSV Template Guidelines
To run a batch analysis, upload a `.csv` file where one of the columns represents the review content. Sentify AI automatically searches for columns named:
- `text`, `review`, `comment`, `message`, `tweet`, `feedback`, `content`

If none of those columns exist, it defaults to analyzing the first column in the file. A download button for a sample CSV template is provided directly inside the **Bulk Upload** tab.
