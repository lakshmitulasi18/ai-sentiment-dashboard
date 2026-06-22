from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import pickle
import pandas as pd
import io
import jwt
import datetime
import re
from functools import wraps
from werkzeug.security import generate_password_hash, check_password_hash

import db
import train_model

app = Flask(__name__)
# Enable CORS for frontend integration
CORS(app)

app.config['SECRET_KEY'] = 'sentify-ai-secret-key-2026'
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'model.pkl')
VECTORIZER_PATH = os.path.join(os.path.dirname(__file__), 'vectorizer.pkl')

model = None
vectorizer = None

def load_ml_model():
    global model, vectorizer
    if not os.path.exists(MODEL_PATH) or not os.path.exists(VECTORIZER_PATH):
        print("Model or vectorizer not found. Running training script...")
        train_model.train()
    
    with open(MODEL_PATH, 'rb') as f:
        model = pickle.load(f)
    with open(VECTORIZER_PATH, 'rb') as f:
        vectorizer = pickle.load(f)
    print("Model and vectorizer loaded successfully.")

# Initialize DB and Load ML Model
db.init_db()
load_ml_model()

# JWT Token Required Decorator/Middleware
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            if auth_header.startswith('Bearer '):
                token = auth_header.split(" ")[1]
        
        if not token:
            return jsonify({'error': 'Token is missing!'}), 401
        
        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = db.get_user_by_id(data['user_id'])
            if not current_user:
                return jsonify({'error': 'User not found!'}), 401
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Session expired. Please log in again.'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Session token is invalid.'}), 401
            
        return f(current_user, *args, **kwargs)
    return decorated

def classify_text(text):
    if not text or not text.strip():
        return "neutral", 0.0
    
    vec_text = vectorizer.transform([text])
    prediction = model.predict(vec_text)[0]
    
    probabilities = model.predict_proba(vec_text)[0]
    class_idx = list(model.classes_).index(prediction)
    confidence = probabilities[class_idx]
    
    return prediction, float(confidence)

# ----------------- Authentication Routes -----------------

@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()
    
    if not username or not password:
        return jsonify({"error": "Username and password are required."}), 400
        
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters long."}), 400
        
    password_hash = generate_password_hash(password)
    user_id = db.create_user(username, password_hash)
    
    if user_id is None:
        return jsonify({"error": "Username is already taken."}), 409
        
    return jsonify({
        "message": "User registered successfully.",
        "user_id": user_id
    }), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()
    
    if not username or not password:
        return jsonify({"error": "Username and password are required."}), 400
        
    user = db.get_user_by_username(username)
    if not user or not check_password_hash(user['password_hash'], password):
        return jsonify({"error": "Invalid username or password."}), 401
        
    # Generate JWT Token valid for 24 hours
    token = jwt.encode({
        'user_id': user['id'],
        'username': user['username'],
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }, app.config['SECRET_KEY'], algorithm="HS256")
    
    # Handle pyjwt bytes encoding safe check (newer pyjwt outputs strings directly)
    token_str = token.decode('UTF-8') if isinstance(token, bytes) else token
    
    return jsonify({
        "token": token_str,
        "user": {
            "id": user['id'],
            "username": user['username']
        }
    }), 200

# ----------------- Secure Dashboard & ML Routes -----------------

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        "status": "healthy",
        "model_loaded": model is not None,
        "database_connected": True
    }), 200

@app.route('/api/predict', methods=['POST'])
@token_required
def predict(current_user):
    data = request.get_json() or {}
    text = data.get('text', '').strip()
    
    if not text:
        return jsonify({"error": "No text provided"}), 400
        
    sentiment, confidence = classify_text(text)
    
    db_id = db.insert_prediction(
        user_id=current_user['id'],
        input_text=text,
        sentiment_label=sentiment,
        confidence_score=confidence,
        source_type='manual'
    )
    
    return jsonify({
        "id": db_id,
        "text": text,
        "sentiment": sentiment,
        "confidence": confidence
    }), 200

@app.route('/api/bulk-predict', methods=['POST'])
@token_required
def bulk_predict(current_user):
    if 'file' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No file selected"}), 400
        
    try:
        stream = io.StringIO(file.stream.read().decode("utf8"), newline=None)
        df = pd.read_csv(stream)
        
        if df.empty:
            return jsonify({"error": "Uploaded CSV file is empty"}), 400
            
        possible_cols = ['text', 'review', 'comment', 'message', 'tweet', 'feedback', 'content']
        text_column = None
        for col in df.columns:
            if col.lower() in possible_cols:
                text_column = col
                break
                
        if text_column is None:
            text_column = df.columns[0]
            
        results = []
        db_records = []
        
        for _, row in df.iterrows():
            text_val = str(row[text_column]).strip()
            if not text_val or text_val.lower() == 'nan':
                continue
                
            sentiment, confidence = classify_text(text_val)
            results.append({
                "text": text_val,
                "sentiment": sentiment,
                "confidence": confidence
            })
            db_records.append((text_val, sentiment, confidence, 'csv'))
            
        if db_records:
            db.insert_predictions_bulk(current_user['id'], db_records)
            
        return jsonify({
            "analyzed_count": len(results),
            "results": results
        }), 200
        
    except Exception as e:
        return jsonify({"error": f"Failed to process CSV file: {str(e)}"}), 500

@app.route('/api/history', methods=['GET'])
@token_required
def get_history(current_user):
    search_query = request.args.get('q', None)
    sentiment_filter = request.args.get('sentiment', None)
    source_filter = request.args.get('source', None)
    sort_by = request.args.get('sort_by', 'date')
    sort_dir = request.args.get('sort_dir', 'desc')
    
    try:
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 10))
    except ValueError:
        page = 1
        limit = 10
        
    offset = (page - 1) * limit
    
    history, total_count = db.get_history(
        user_id=current_user['id'],
        search_query=search_query,
        sentiment_filter=sentiment_filter,
        source_filter=source_filter,
        sort_by=sort_by,
        sort_dir=sort_dir,
        limit=limit,
        offset=offset
    )
    
    return jsonify({
        "data": history,
        "total": total_count,
        "page": page,
        "limit": limit
    }), 200

@app.route('/api/history/<int:record_id>', methods=['DELETE'])
@token_required
def delete_history_record(current_user, record_id):
    success = db.delete_prediction(current_user['id'], record_id)
    if not success:
        return jsonify({"error": "Record not found or access denied."}), 404
    return jsonify({"message": "Record successfully deleted."}), 200

@app.route('/api/stats', methods=['GET'])
@token_required
def get_stats(current_user):
    stats = db.get_stats(current_user['id'])
    
    # Process Word Cloud from raw texts
    raw_texts = stats.pop('raw_texts', [])
    word_counts = {}
    stopwords = {
        'the', 'is', 'and', 'of', 'to', 'a', 'in', 'it', 'i', 'this', 'that', 'you', 'for', 'on', 'with', 
        'as', 'at', 'by', 'an', 'be', 'my', 'are', 'was', 'were', 'have', 'had', 'has', 'but', 
        'or', 'not', 'your', 'we', 'they', 'our', 'us', 'me', 'him', 'her', 'them', 'so', 'too', 'very', 
        'just', 'about', 'more', 'some', 'any', 'than', 'then', 'here', 'there', 'what', 'which', 'who', 
        'how', 'why', 'all', 'both', 'each', 'few', 'most', 'other', 'such', 'no', 'nor', 'only', 'own', 
        'same', 'can', 'will', 'don', 'should', 'now', 'shouldn', 'wouldn', 'wasn', 'weren', 'isn', 'haven',
        'hasn', 'hadn', 'didn', 'doesn', 'couldn'
    }
    
    for text in raw_texts:
        words = re.findall(r'\b\w+\b', text.lower())
        for w in words:
            if len(w) > 2 and w not in stopwords:
                word_counts[w] = word_counts.get(w, 0) + 1
                
    sorted_words = sorted(word_counts.items(), key=lambda x: x[1], reverse=True)[:25]
    stats['word_cloud'] = [{'text': w, 'value': c} for w, c in sorted_words]
    
    return jsonify(stats), 200

@app.route('/api/clear-history', methods=['POST', 'DELETE'])
@token_required
def clear_history(current_user):
    db.clear_all_history(current_user['id'])
    return jsonify({"message": "History successfully cleared."}), 200

if __name__ == '__main__':
    # Start Flask on port 5000
    app.run(host='127.0.0.1', port=5000, debug=True)
