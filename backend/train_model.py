import pickle
import os
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, accuracy_score

# Define a balanced training dataset
TRAINING_DATA = [
    # Positive Sentiments
    ("I absolutely love this product! It works perfectly and exceeded my expectations.", "positive"),
    ("Great quality and excellent customer service. Highly recommend!", "positive"),
    ("This is the best purchase I have made this year. Absolutely fantastic.", "positive"),
    ("So happy with my order. The shipping was extremely fast.", "positive"),
    ("Really good experience, everything works as advertised.", "positive"),
    ("Amazing performance and very easy to set up. Five stars!", "positive"),
    ("Beautiful design, durable material, and very functional.", "positive"),
    ("I am highly satisfied with this service. They did a wonderful job.", "positive"),
    ("Outstanding product! Worth every single penny.", "positive"),
    ("The customer support team was incredibly helpful and friendly.", "positive"),
    ("This app is amazing! It saved me so much time and effort.", "positive"),
    ("Very pleased with the quality. Will definitely buy again.", "positive"),
    ("The design is sleek and modern. I love using it daily.", "positive"),
    ("Excellent value for money. Very cheap but high quality.", "positive"),
    ("Works like a charm! Couldn't be happier with it.", "positive"),
    ("Impressive speed and responsiveness. A top-tier product.", "positive"),
    ("Highly recommended for anyone looking for reliability.", "positive"),
    ("This is a game-changer! Brilliant execution and design.", "positive"),
    ("The package arrived early and in perfect condition.", "positive"),
    ("Awesome features and very intuitive user interface.", "positive"),
    ("Super convenient and works flawlessly. Love it!", "positive"),
    ("Great customer care and super fast responses.", "positive"),
    ("The quality is superb. Definitely a premium experience.", "positive"),
    ("I had a wonderful experience. Staff was polite and fast.", "positive"),
    ("Perfect fit and very comfortable. Absolutely love it.", "positive"),
    ("Highly efficient and runs extremely quiet.", "positive"),
    ("Brilliant idea and executed perfectly. Very satisfied.", "positive"),
    ("Very user friendly and looks beautiful.", "positive"),
    ("This exceeds expectations. Extremely well made.", "positive"),
    ("This product is a lifesaver. Absolutely incredible.", "positive"),

    # Neutral Sentiments
    ("It is okay, nothing special but does the job.", "neutral"),
    ("The product is average. It is not bad, but it is not great either.", "neutral"),
    ("It works as expected. Standard quality.", "neutral"),
    ("Shipping took a normal amount of time. Average service.", "neutral"),
    ("The product is fine for the price, but there are better options.", "neutral"),
    ("It is a simple design. Performs basic functions okay.", "neutral"),
    ("Neither good nor bad. Just a typical product.", "neutral"),
    ("It does what it says. Not particularly impressed, but not disappointed.", "neutral"),
    ("The quality is standard. Nothing to write home about.", "neutral"),
    ("It works, but it feels a bit cheap. Decent for general use.", "neutral"),
    ("Average performance. It is alright.", "neutral"),
    ("The color is slightly different from the photo, but the item is okay.", "neutral"),
    ("It is a standard item. Normal packaging and standard delivery.", "neutral"),
    ("Okay quality. Useful for basic needs.", "neutral"),
    ("It fits fine but the material is just standard.", "neutral"),
    ("It is an ordinary device with basic features.", "neutral"),
    ("The setup was neutral, not too hard but not simple.", "neutral"),
    ("It performs adequately under normal circumstances.", "neutral"),
    ("Nothing special, just your typical everyday item.", "neutral"),
    ("It is acceptable for temporary use.", "neutral"),
    ("Mediocre quality but it functions as described.", "neutral"),
    ("It is a fair product for the price tag.", "neutral"),
    ("Does the job, nothing more, nothing less.", "neutral"),
    ("It's alright, matches the description but doesn't wow me.", "neutral"),
    ("Standard functionality. Setup was average.", "neutral"),
    ("Fairly simple to operate. Average results.", "neutral"),
    ("It serves its purpose. Standard delivery times.", "neutral"),
    ("The material is okay. Not premium, not low quality.", "neutral"),
    ("Just a normal experience. No issues, no highlights.", "neutral"),
    ("It is fine. Works okay for now.", "neutral"),

    # Negative Sentiments
    ("This is the worst product I have ever bought. Waste of money!", "negative"),
    ("Terrible quality. It broke on the very first day of use.", "negative"),
    ("Extremely disappointed. The description was completely misleading.", "negative"),
    ("Horrible customer service. They ignored my emails for weeks.", "negative"),
    ("The item arrived damaged and unusable. Do not buy!", "negative"),
    ("Very poor performance. It is extremely slow and laggy.", "negative"),
    ("I hate this product. It is a complete waste of time.", "negative"),
    ("The quality is awful. Feels very cheap and plastic.", "negative"),
    ("It does not work at all. Completely useless item.", "negative"),
    ("Very bad experience. The shipping was delayed and support was rude.", "negative"),
    ("I regret buying this. It does not match the description.", "negative"),
    ("Super disappointed with this purchase. Defective unit.", "negative"),
    ("This is garbage. Save your money and buy something else.", "negative"),
    ("The app keeps crashing. Extremely frustrating experience.", "negative"),
    ("Awful packaging and the item was scratched.", "negative"),
    ("It stopped working after a week. Cheaply made.", "negative"),
    ("Terrible design. Very difficult to use and uncomfortable.", "negative"),
    ("No customer support response. Very unprofessional service.", "negative"),
    ("Do not recommend. It is overpriced and low quality.", "negative"),
    ("Very low quality material. Ripped almost immediately.", "negative"),
    ("It is extremely complicated to set up and didn't even work.", "negative"),
    ("Very unsatisfied. It feels like a scam.", "negative"),
    ("The worst purchase. It is noisy and breaks down constantly.", "negative"),
    ("Unusable product. Highly disappointed with this purchase.", "negative"),
    ("A total waste of cash. Terrible build quality.", "negative"),
    ("Poor customer relation. Delayed shipping and bad support.", "negative"),
    ("The description is a lie. The item is useless.", "negative"),
    ("Extremely bad performance. It froze my computer.", "negative"),
    ("Defective item, returned it immediately. Terrible service.", "negative"),
    ("This product is junk. Avoid it at all costs.", "negative")
]

# Add more samples to boost vocabulary coverage and robustness
EXTRA_POSITIVE = [
    ("superb quality, very pleased", "positive"),
    ("brilliant support and quick resolution", "positive"),
    ("delightful service, will return again", "positive"),
    ("absolutely fantastic experience", "positive"),
    ("works perfectly, fast and easy", "positive"),
    ("highly recommend this amazing tool", "positive"),
    ("great product, highly durable and fast", "positive"),
    ("love it! works like a charm", "positive"),
    ("so easy to use and very helpful", "positive"),
    ("excellent value, best price ever", "positive")
]

EXTRA_NEUTRAL = [
    ("it is okay, just simple", "neutral"),
    ("nothing special but works", "neutral"),
    ("as described, standard delivery", "neutral"),
    ("it is alright, not impressive", "neutral"),
    ("mediocre quality, average speed", "neutral"),
    ("normal product, nothing major to report", "neutral"),
    ("standard features, does the basic work", "neutral"),
    ("neither good nor bad, just normal", "neutral"),
    ("acceptable quality, standard packing", "neutral"),
    ("serves the purpose, standard item", "neutral")
]

EXTRA_NEGATIVE = [
    ("awful experience, terribly slow", "negative"),
    ("useless product, do not buy", "negative"),
    ("broke immediately, waste of cash", "negative"),
    ("very disappointed, poor quality", "negative"),
    ("horrible customer care and shipping", "negative"),
    ("save your money, it is garbage", "negative"),
    ("worst app ever, keeps crashing", "negative"),
    ("unreliable and poorly designed", "negative"),
    ("defective item, very bad quality", "negative"),
    ("very unsatisfied, terrible service", "negative")
]

ALL_DATA = TRAINING_DATA + EXTRA_POSITIVE + EXTRA_NEUTRAL + EXTRA_NEGATIVE

def train():
    print(f"Loading {len(ALL_DATA)} training samples...")
    texts = [item[0] for item in ALL_DATA]
    labels = [item[1] for item in ALL_DATA]
    
    # Vectorization using TF-IDF
    vectorizer = TfidfVectorizer(
        lowercase=True,
        stop_words='english',
        ngram_range=(1, 2),  # unigrams and bigrams
        min_df=1
    )
    
    X = vectorizer.fit_transform(texts)
    y = np.array(labels)
    
    # Logistic Regression
    # We set C=2.0 for slightly stronger regularization mapping, and multi_class='multinomial'
    model = LogisticRegression(C=2.0, max_iter=200, random_state=42)
    model.fit(X, y)
    
    # Evaluate model on training data (since dataset is small)
    y_pred = model.predict(X)
    accuracy = accuracy_score(y, y_pred)
    print(f"Model Accuracy on Training Set: {accuracy * 100:.2f}%")
    print("\nClassification Report:")
    print(classification_report(y, y_pred))
    
    # Save the model and vectorizer
    backend_dir = os.path.dirname(__file__)
    model_path = os.path.join(backend_dir, 'model.pkl')
    vec_path = os.path.join(backend_dir, 'vectorizer.pkl')
    
    with open(model_path, 'wb') as f:
        pickle.dump(model, f)
        
    with open(vec_path, 'wb') as f:
        pickle.dump(vectorizer, f)
        
    print(f"Model saved to {model_path}")
    print(f"Vectorizer saved to {vec_path}")

if __name__ == '__main__':
    train()
