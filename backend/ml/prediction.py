import pandas as pd
import joblib
import json
import os
import numpy as np
from preprocessing import DataPreprocessor

# Define the targets mapped in training
TARGETS = [
    'batting_friendly',
    'spin_friendly',
    'pace_friendly',
    'dew_impact',
    'toss_advantage'
]

class PitchVisionPredictor:
    def __init__(self, model_dir='models'):
        self.model_dir = model_dir
        self.processor = DataPreprocessor()
        self.models = {}
        self.is_loaded = False

    def load_artifacts(self):
        """Loads the preprocessor pipeline and all trained models."""
        if not os.path.exists(self.model_dir):
            raise FileNotFoundError(f"Model directory '{self.model_dir}' not found. Run train.py first.")
            
        self.processor.load_pipeline(self.model_dir)
        
        for target in TARGETS:
            model_path = os.path.join(self.model_dir, f"model_{target}.pkl")
            if os.path.exists(model_path):
                self.models[target] = joblib.load(model_path)
            else:
                print(f"Warning: Model for {target} not found at {model_path}")
                
        self.is_loaded = True

    def predict(self, input_data: dict):
        """
        Takes a dictionary of input features, preprocesses it, and returns predictions.
        """
        if not self.is_loaded:
            self.load_artifacts()
            
        # Convert single dictionary to DataFrame
        df = pd.DataFrame([input_data])
        
        # Ensure all expected columns are present
        expected_cols = self.processor.numerical_cols + self.processor.categorical_cols
        for col in expected_cols:
            if col not in df.columns:
                df[col] = np.nan # Will be imputed
                
        # Preprocess (is_training=False prevents fitting on new data)
        processed_df = self.processor.preprocess(df, is_training=False)
        X = processed_df[expected_cols]
        
        results = {}
        for target, model in self.models.items():
            # Get probability of class 1 (True)
            if hasattr(model, 'predict_proba'):
                prob = model.predict_proba(X)[0][1]
            else:
                prob = float(model.predict(X)[0])
                
            # Class prediction
            prediction = int(model.predict(X)[0])
            
            results[target] = {
                'prediction': prediction,
                'probability': float(prob)
            }
            
        return results

if __name__ == '__main__':
    # Test Inference
    sample_input = {
        'venue': 'Wankhede',
        'temperature': 32.5,
        'humidity': 75.0,
        'grass_coverage': 20.0,
        'pitch_hardness': 8.5,
        'match_type': 'T20',
        'team_history_rating': 85.0,
        'toss_decision': 'Bat',
        'boundary_dimension': 65.0,
        'weather_conditions': 'Clear',
        'avg_first_innings_score': 190.0
    }
    
    try:
        predictor = PitchVisionPredictor()
        predictions = predictor.predict(sample_input)
        print("Inference successful. Results:")
        print(json.dumps(predictions, indent=4))
    except Exception as e:
        print(f"Inference failed: {str(e)}")
