import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.impute import SimpleImputer
import joblib
import os

class DataPreprocessor:
    def __init__(self):
        self.imputers = {}
        self.label_encoders = {}
        self.scaler = StandardScaler()
        self.categorical_cols = ['venue', 'match_type', 'toss_decision', 'weather_conditions']
        self.numerical_cols = ['temperature', 'humidity', 'grass_coverage', 'pitch_hardness', 
                               'team_history_rating', 'boundary_dimension', 'avg_first_innings_score']
        
    def load_data(self, filepath):
        return pd.read_csv(filepath)
        
    def handle_missing_values(self, df, is_training=True):
        df_clean = df.copy()
        
        # Numeric Imputation (Mean)
        for col in self.numerical_cols:
            if is_training:
                imputer = SimpleImputer(strategy='mean')
                df_clean[col] = imputer.fit_transform(df_clean[[col]])
                self.imputers[col] = imputer
            else:
                if col in self.imputers:
                    df_clean[col] = self.imputers[col].transform(df_clean[[col]])
                    
        # Categorical Imputation (Mode)
        for col in self.categorical_cols:
            if is_training:
                imputer = SimpleImputer(strategy='most_frequent')
                df_clean[col] = imputer.fit_transform(df_clean[[col]]).ravel()
                self.imputers[col] = imputer
            else:
                if col in self.imputers:
                    df_clean[col] = self.imputers[col].transform(df_clean[[col]]).ravel()
                    
        return df_clean

    def encode_categorical(self, df, is_training=True):
        df_encoded = df.copy()
        for col in self.categorical_cols:
            if is_training:
                le = LabelEncoder()
                df_encoded[col] = le.fit_transform(df_encoded[col])
                self.label_encoders[col] = le
            else:
                if col in self.label_encoders:
                    # Handle unseen labels by assigning a default or handling exception
                    le = self.label_encoders[col]
                    # Map unknown categories to a default known one (0)
                    df_encoded[col] = df_encoded[col].apply(lambda x: x if x in le.classes_ else le.classes_[0])
                    df_encoded[col] = le.transform(df_encoded[col])
        return df_encoded

    def scale_features(self, df, is_training=True):
        df_scaled = df.copy()
        features = self.numerical_cols + self.categorical_cols
        if is_training:
            df_scaled[features] = self.scaler.fit_transform(df_scaled[features])
        else:
            df_scaled[features] = self.scaler.transform(df_scaled[features])
        return df_scaled

    def preprocess(self, df, is_training=True):
        df = self.handle_missing_values(df, is_training)
        df = self.encode_categorical(df, is_training)
        df = self.scale_features(df, is_training)
        return df

    def save_pipeline(self, model_dir='models'):
        os.makedirs(model_dir, exist_ok=True)
        joblib.dump(self.imputers, f'{model_dir}/imputers.pkl')
        joblib.dump(self.label_encoders, f'{model_dir}/label_encoders.pkl')
        joblib.dump(self.scaler, f'{model_dir}/scaler.pkl')

    def load_pipeline(self, model_dir='models'):
        self.imputers = joblib.load(f'{model_dir}/imputers.pkl')
        self.label_encoders = joblib.load(f'{model_dir}/label_encoders.pkl')
        self.scaler = joblib.load(f'{model_dir}/scaler.pkl')

if __name__ == '__main__':
    # Test the preprocessor
    import os
    if not os.path.exists('cricket_data.csv'):
        print("Run data_generator.py first.")
    else:
        processor = DataPreprocessor()
        df = processor.load_data('cricket_data.csv')
        processed_df = processor.preprocess(df, is_training=True)
        processor.save_pipeline()
        print("Preprocessing successful. Pipeline saved.")
