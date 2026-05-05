import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
import pickle
import os

# Dummy data for initial model training
# In a real app, this would be trained on actual database data

def train_demand_model():
    # Predicting if a book will be in high demand (1) or low demand (0)
    data = {
        'category_code': np.random.randint(0, 10, 100),
        'past_issues': np.random.randint(0, 50, 100),
        'wishlist_count': np.random.randint(0, 20, 100),
        'demand': np.random.randint(0, 2, 100)
    }
    df = pd.DataFrame(data)
    X = df[['category_code', 'past_issues', 'wishlist_count']]
    y = df['demand']
    
    model = RandomForestClassifier()
    model.fit(X, y)
    
    with open('demand_model.pkl', 'wb') as f:
        pickle.dump(model, f)

def train_late_return_model():
    # Predicting if a user will return a book late (1) or on time (0)
    data = {
        'user_past_lates': np.random.randint(0, 5, 100),
        'days_to_due': np.random.randint(1, 15, 100),
        'book_popularity': np.random.randint(1, 10, 100),
        'is_late': np.random.randint(0, 2, 100)
    }
    df = pd.DataFrame(data)
    X = df[['user_past_lates', 'days_to_due', 'book_popularity']]
    y = df['is_late']
    
    model = RandomForestClassifier()
    model.fit(X, y)
    
    with open('late_return_model.pkl', 'wb') as f:
        pickle.dump(model, f)

if __name__ == "__main__":
    train_demand_model()
    train_late_return_model()
    print("ML Models trained and saved.")
