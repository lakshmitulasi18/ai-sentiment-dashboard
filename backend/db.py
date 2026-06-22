import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), 'sentiment.db')
SCHEMA_PATH = os.path.join(os.path.dirname(__file__), 'schema.sql')

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    if not os.path.exists(SCHEMA_PATH):
        print(f"Error: {SCHEMA_PATH} does not exist.")
        return
    
    # We check if migration is needed (i.e. does users table exist? or does user_id exist in sentiment_history?)
    need_reinit = False
    if os.path.exists(DB_PATH):
        try:
            with get_db_connection() as conn:
                # Test if users table exists
                conn.execute("SELECT 1 FROM users LIMIT 1")
                # Test if user_id column exists in sentiment_history
                conn.execute("SELECT user_id FROM sentiment_history LIMIT 1")
        except sqlite3.OperationalError:
            # Table or column missing, we need to rebuild
            print("Detected database schema mismatch. Re-initializing database...")
            need_reinit = True

    if need_reinit:
        # Close connection and delete old database to prevent conflict
        try:
            os.remove(DB_PATH)
        except OSError:
            pass

    with get_db_connection() as conn:
        with open(SCHEMA_PATH, 'r') as f:
            conn.executescript(f.read())
    print("Database initialized successfully.")

# User Management Functions
def create_user(username, password_hash):
    try:
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                "INSERT INTO users (username, password_hash) VALUES (?, ?)",
                (username, password_hash)
            )
            conn.commit()
            return cursor.lastrowid
    except sqlite3.IntegrityError:
        return None  # Username already exists

def get_user_by_username(username):
    with get_db_connection() as conn:
        row = conn.execute("SELECT * FROM users WHERE username = ?", (username,)).fetchone()
        return dict(row) if row else None

def get_user_by_id(user_id):
    with get_db_connection() as conn:
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        return dict(row) if row else None

# Sentiment Prediction Functions
def insert_prediction(user_id, input_text, sentiment_label, confidence_score, source_type='manual'):
    with get_db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO sentiment_history (user_id, input_text, sentiment_label, confidence_score, source_type)
            VALUES (?, ?, ?, ?, ?)
            """,
            (user_id, input_text, sentiment_label, float(confidence_score), source_type)
        )
        conn.commit()
        return cursor.lastrowid

def insert_predictions_bulk(user_id, records):
    """
    records is a list of tuples: (input_text, sentiment_label, confidence_score, source_type)
    """
    db_records = [(user_id, r[0], r[1], r[2], r[3]) for r in records]
    with get_db_connection() as conn:
        cursor = conn.cursor()
        cursor.executemany(
            """
            INSERT INTO sentiment_history (user_id, input_text, sentiment_label, confidence_score, source_type)
            VALUES (?, ?, ?, ?, ?)
            """,
            db_records
        )
        conn.commit()
        return cursor.rowcount

def delete_prediction(user_id, record_id):
    with get_db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "DELETE FROM sentiment_history WHERE id = ? AND user_id = ?",
            (record_id, user_id)
        )
        conn.commit()
        return cursor.rowcount > 0

def get_history(user_id, search_query=None, sentiment_filter=None, source_filter=None, sort_by='date', sort_dir='desc', limit=50, offset=0):
    query = "SELECT * FROM sentiment_history WHERE user_id = ?"
    params = [user_id]

    if search_query:
        query += " AND input_text LIKE ?"
        params.append(f"%{search_query}%")
    
    if sentiment_filter:
        query += " AND sentiment_label = ?"
        params.append(sentiment_filter)
        
    if source_filter:
        query += " AND source_type = ?"
        params.append(source_filter)

    # Get total count for pagination metadata
    count_query = query.replace("SELECT *", "SELECT COUNT(*)", 1)
    
    valid_cols = {
        'id': 'id',
        'date': 'created_at',
        'confidence': 'confidence_score',
        'sentiment': 'sentiment_label'
    }
    sort_col = valid_cols.get(sort_by, 'created_at')
    sort_order = 'DESC' if sort_dir.lower() == 'desc' else 'ASC'
    
    query += f" ORDER BY {sort_col} {sort_order} LIMIT ? OFFSET ?"
    params_for_data = params + [limit, offset]

    with get_db_connection() as conn:
        total_count = conn.execute(count_query, params).fetchone()[0]
        rows = conn.execute(query, params_for_data).fetchall()
        
    history = [dict(row) for row in rows]
    return history, total_count

def get_stats(user_id):
    with get_db_connection() as conn:
        # Total counts
        total = conn.execute("SELECT COUNT(*) FROM sentiment_history WHERE user_id = ?", (user_id,)).fetchone()[0]
        
        # Counts per sentiment label
        labels = conn.execute(
            """
            SELECT sentiment_label, COUNT(*) as count 
            FROM sentiment_history 
            WHERE user_id = ? 
            GROUP BY sentiment_label
            """, 
            (user_id,)
        ).fetchall()
        label_counts = {row['sentiment_label']: row['count'] for row in labels}
        
        # Standardize labels
        for label in ['positive', 'neutral', 'negative']:
            if label not in label_counts:
                label_counts[label] = 0
                
        # Average confidence
        avg_conf = conn.execute(
            "SELECT AVG(confidence_score) FROM sentiment_history WHERE user_id = ?", 
            (user_id,)
        ).fetchone()[0]
        avg_confidence = round(avg_conf, 4) if avg_conf is not None else 0.0
        
        # Trend data: group by Date and Sentiment
        trend_rows = conn.execute(
            """
            SELECT DATE(created_at) as date_val, sentiment_label, COUNT(*) as count
            FROM sentiment_history
            WHERE user_id = ?
            GROUP BY date_val, sentiment_label
            ORDER BY date_val ASC
            """,
            (user_id,)
        ).fetchall()
        
        # Group trends by date
        trends_map = {}
        for row in trend_rows:
            date_str = row['date_val']
            label = row['sentiment_label']
            count = row['count']
            
            if date_str not in trends_map:
                trends_map[date_str] = {"date": date_str, "positive": 0, "neutral": 0, "negative": 0}
            
            trends_map[date_str][label] = count
            
        trends = sorted(list(trends_map.values()), key=lambda x: x['date'])
        
        # Recent activity (last 5 predictions)
        recent_rows = conn.execute(
            "SELECT * FROM sentiment_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 5",
            (user_id,)
        ).fetchall()
        recent = [dict(row) for row in recent_rows]

        # Fetch all input_texts for user to compile text clouds
        text_rows = conn.execute(
            "SELECT input_text FROM sentiment_history WHERE user_id = ?",
            (user_id,)
        ).fetchall()
        raw_texts = [row['input_text'] for row in text_rows]

    return {
        "total_analyzed": total,
        "sentiment_distribution": label_counts,
        "average_confidence": avg_confidence,
        "trends": trends,
        "recent_activity": recent,
        "raw_texts": raw_texts
    }

def clear_all_history(user_id):
    with get_db_connection() as conn:
        conn.execute("DELETE FROM sentiment_history WHERE user_id = ?", (user_id,))
        conn.commit()
    print(f"Database history cleared for user {user_id}.")
