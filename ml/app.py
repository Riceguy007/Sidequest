from flask import Flask, request, jsonify
import joblib
import pandas as pd
import os

app = Flask(__name__)

model = None
if os.path.exists('model/pricing_model.pkl'):
    model = joblib.load('model/pricing_model.pkl')

@app.route('/predict', methods=['POST'])
def predict_price():
    if not model:
        return jsonify({'error': 'Model not trained or missing. Run train.py first.'}), 500
        
    features = request.json
    distance = features.get('distance_m', 500)
    urgency = features.get('urgency', 1)
    fragility = features.get('fragility', 0)
    is_raining = features.get('is_raining', 0)
    
    X = pd.DataFrame([{
        'distance_m': distance,
        'urgency': urgency, 
        'fragility': fragility,
        'is_raining': is_raining
    }])
    
    pred = model.predict(X)
    price = max(10, round(float(pred[0]), 2))
    
    return jsonify({'suggested_price_inr': price})

if __name__ == '__main__':
    app.run(port=5001, host="0.0.0.0")
