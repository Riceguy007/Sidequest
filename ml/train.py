import pandas as pd
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error
import joblib
import os

def train_model():
    if not os.path.exists('data/mock_deliveries.csv'):
        print("Data not found, please run data/generate_data.py first.")
        return
        
    df = pd.read_csv('data/mock_deliveries.csv')
    X = df[['distance_m', 'urgency', 'fragility', 'is_raining']]
    y = df['price_inr']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    model = xgb.XGBRegressor(objective='reg:squarederror', n_estimators=100, learning_rate=0.1, max_depth=3)
    model.fit(X_train, y_train)
    
    preds = model.predict(X_test)
    mse = mean_squared_error(y_test, preds)
    print(f"Model MSE: {mse:.2f}")
    
    os.makedirs('model', exist_ok=True)
    joblib.dump(model, 'model/pricing_model.pkl')
    print("Saved model to model/pricing_model.pkl")

if __name__ == "__main__":
    train_model()
