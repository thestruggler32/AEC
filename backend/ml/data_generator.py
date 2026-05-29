import pandas as pd
import numpy as np

def generate_mock_data(num_samples=1000):
    np.random.seed(42)
    
    venues = ['Wankhede', 'Eden Gardens', 'MCG', 'Lords', 'Chepauk']
    match_types = ['T20', 'ODI', 'Test']
    teams = ['IND', 'AUS', 'ENG', 'SA', 'NZ']
    
    data = {
        'venue': np.random.choice(venues, num_samples),
        'temperature': np.random.uniform(20, 40, num_samples).round(1),
        'humidity': np.random.uniform(30, 90, num_samples).round(1),
        'grass_coverage': np.random.uniform(0, 100, num_samples).round(1),
        'pitch_hardness': np.random.uniform(1, 10, num_samples).round(1),
        'match_type': np.random.choice(match_types, num_samples),
        'team_history_rating': np.random.uniform(50, 100, num_samples).round(1),
        'toss_decision': np.random.choice(['Bat', 'Bowl'], num_samples),
        'boundary_dimension': np.random.uniform(60, 85, num_samples).round(1),
        'weather_conditions': np.random.choice(['Clear', 'Cloudy', 'Overcast'], num_samples),
        'avg_first_innings_score': np.random.uniform(140, 220, num_samples).round(0)
    }
    
    df = pd.DataFrame(data)
    
    # Introduce some missing values to test handling
    df.loc[np.random.choice(df.index, 50), 'temperature'] = np.nan
    df.loc[np.random.choice(df.index, 30), 'grass_coverage'] = np.nan
    
    # Generate Target Variables
    # 1. Expected score range (Regression target)
    # Influenced by pitch hardness, boundary, and team history
    df['expected_score'] = df['avg_first_innings_score'] + (df['pitch_hardness'] * 2) - ((df['boundary_dimension'] - 70) * 1.5) + np.random.normal(0, 10, num_samples)
    
    # 2. Pitch Classification Targets (Classification)
    # Batting friendly if hardness > 6, grass < 40, boundaries < 75
    df['is_batting_friendly'] = ((df['pitch_hardness'] > 6) & (df['grass_coverage'] < 40) & (df['boundary_dimension'] < 75)).astype(int)
    
    # Spin friendly if hardness < 5, humidity > 60
    df['is_spin_friendly'] = ((df['pitch_hardness'] < 5) & (df['humidity'] > 60)).astype(int)
    
    # Pace friendly if grass > 50, overcast
    df['is_pace_friendly'] = ((df['grass_coverage'] > 50) & (df['weather_conditions'] == 'Overcast')).astype(int)
    
    # Dew impact (High if humidity > 70 and temp < 28)
    df['high_dew_impact'] = ((df['humidity'] > 70) & (df['temperature'] < 28)).astype(int)
    
    # Toss advantage (1 if toss winner won match) - pseudo random based on decision and conditions
    df['toss_advantage_prob'] = np.where(
        (df['toss_decision'] == 'Bat') & (df['is_batting_friendly'] == 1),
        np.random.uniform(0.6, 0.9, num_samples),
        np.random.uniform(0.3, 0.6, num_samples)
    ).round(2)
    df['toss_winner_won'] = (df['toss_advantage_prob'] > 0.5).astype(int)

    df.to_csv('cricket_data.csv', index=False)
    print("Mock dataset generated at cricket_data.csv")

if __name__ == "__main__":
    generate_mock_data()
