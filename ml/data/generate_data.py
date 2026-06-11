import pandas as pd
import numpy as np
import random
import os

def generate_mock_deliveries(num_samples=1000):
    data = []
    
    categories = ['Snacks', 'Stationery', 'Electronics', 'Electronics', 'Fragile', 'Other']
    
    for _ in range(num_samples):
        distance = random.randint(100, 3000)
        urgency = random.choice([0, 1, 2])
        fragility = random.choice([0, 1, 1, 2, 3])
        category = random.choice(categories)
        is_raining = random.choice([0, 0, 0, 1])
        
        # Base logical formula for Price
        # Base: Rs 10
        # Rs 5 per Km
        # Rs 10 if highly fragile (>1)
        # Rs 10 * urgency
        # + Raining surcharge (Rs 20)
        
        calculated_price = 10 + (5 * (distance/1000)) + (10 if fragility > 1 else 0) + (10 * urgency) + (20 * is_raining)
        # Add realistic noise
        final_price = max(10, round(calculated_price + random.uniform(-5, 5), 2))
        
        data.append({
            'distance_m': distance,
            'urgency': urgency,
            'fragility': fragility,
            'is_raining': is_raining,
            'price_inr': final_price
        })
        
    df = pd.DataFrame(data)
    os.makedirs('data', exist_ok=True)
    df.to_csv('data/mock_deliveries.csv', index=False)
    print(f"Generated {num_samples} samples in data/mock_deliveries.csv")

if __name__ == "__main__":
    generate_mock_deliveries()
