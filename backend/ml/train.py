import pandas as pd
import numpy as np
import json
import os
import joblib
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.model_selection import train_test_split, RandomizedSearchCV
from sklearn.metrics import accuracy_score, f1_score, roc_auc_score, confusion_matrix
from sklearn.ensemble import RandomForestClassifier

from xgboost import XGBClassifier
from lightgbm import LGBMClassifier
from catboost import CatBoostClassifier

from preprocessing import DataPreprocessor

# Target variables to predict
TARGETS = {
    'batting_friendly': 'is_batting_friendly',
    'spin_friendly': 'is_spin_friendly',
    'pace_friendly': 'is_pace_friendly',
    'dew_impact': 'high_dew_impact',
    'toss_advantage': 'toss_winner_won'
}

def train_and_evaluate(X_train, X_test, y_train, y_test, target_name):
    print(f"--- Training models for {target_name} ---")
    
    models = {
        'RandomForest': RandomForestClassifier(random_state=42),
        'XGBoost': XGBClassifier(random_state=42, use_label_encoder=False, eval_metric='logloss'),
        'LightGBM': LGBMClassifier(random_state=42, verbose=-1),
        'CatBoost': CatBoostClassifier(random_state=42, verbose=0)
    }

    best_model_name = ""
    best_model = None
    best_f1 = -1
    metrics_dict = {}

    for name, model in models.items():
        print(f"Training {name}...")
        model.fit(X_train, y_train)
        
        # Predictions
        y_pred = model.predict(X_test)
        y_prob = model.predict_proba(X_test)[:, 1] if hasattr(model, 'predict_proba') else y_pred
        
        # Metrics
        acc = accuracy_score(y_test, y_pred)
        f1 = f1_score(y_test, y_pred, zero_division=0)
        
        try:
            roc_auc = roc_auc_score(y_test, y_prob)
        except ValueError:
            roc_auc = 0.5 # Handle case where only 1 class is in y_test
            
        cm = confusion_matrix(y_test, y_pred).tolist()
        
        metrics_dict[name] = {
            'accuracy': float(acc),
            'f1_score': float(f1),
            'roc_auc': float(roc_auc),
            'confusion_matrix': cm
        }
        
        if f1 > best_f1:
            best_f1 = f1
            best_model_name = name
            best_model = model

    print(f"Best model for {target_name}: {best_model_name} (F1: {best_f1:.4f})")
    return best_model, best_model_name, metrics_dict

def plot_feature_importance(model, model_name, feature_names, target_name, output_dir):
    if hasattr(model, 'feature_importances_'):
        importances = model.feature_importances_
        indices = np.argsort(importances)[::-1]
        
        plt.figure(figsize=(10, 6))
        plt.title(f"Feature Importances - {model_name} ({target_name})")
        plt.bar(range(len(importances)), importances[indices], align="center", color='#39FF14')
        plt.xticks(range(len(importances)), [feature_names[i] for i in indices], rotation=45, ha='right')
        plt.tight_layout()
        plt.savefig(f"{output_dir}/feat_importance_{target_name}.png")
        plt.close()

def main():
    if not os.path.exists('cricket_data.csv'):
        print("Please run data_generator.py first.")
        return

    os.makedirs('models', exist_ok=True)
    os.makedirs('metrics', exist_ok=True)
    
    # 1. Load Data
    processor = DataPreprocessor()
    df = processor.load_data('cricket_data.csv')
    
    # 2. Preprocess Features
    processed_df = processor.preprocess(df, is_training=True)
    processor.save_pipeline('models')
    
    features = processor.numerical_cols + processor.categorical_cols
    X = processed_df[features]
    
    all_metrics = {}

    # 3. Train models for each classification target
    for target_key, target_col in TARGETS.items():
        y = processed_df[target_col]
        
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
        
        best_model, best_name, target_metrics = train_and_evaluate(X_train, X_test, y_train, y_test, target_key)
        
        # Save feature importance
        plot_feature_importance(best_model, best_name, features, target_key, 'metrics')
        
        # Serialize best model
        joblib.dump(best_model, f"models/model_{target_key}.pkl")
        
        all_metrics[target_key] = {
            'best_model': best_name,
            'metrics': target_metrics
        }

    # 4. Save global metrics
    with open('metrics/model_metrics.json', 'w') as f:
        json.dump(all_metrics, f, indent=4)
        
    print("\nPipeline complete. Models saved in /models. Metrics and graphs saved in /metrics.")

if __name__ == '__main__':
    main()
