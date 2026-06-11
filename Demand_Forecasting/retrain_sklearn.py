import pandas as pd
import numpy as np
import joblib
import os
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OrdinalEncoder, StandardScaler
from sklearn.ensemble import RandomForestRegressor

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, '..', '..', 'sales_data.csv')
MODEL_OUT = os.path.join(BASE_DIR, 'rf_demand_pipeline.pkl')

print("Loading data...")
df = pd.read_csv(DATA_PATH)
df['Date'] = pd.to_datetime(df['Date'])

df_model = df.drop(columns=['Units Sold', 'Units Ordered'])
df_model['Day_of_Week'] = df_model['Date'].dt.dayofweek
df_model['Month'] = df_model['Date'].dt.month
df_model['Is_Weekend'] = df_model['Day_of_Week'].apply(lambda x: 1 if x >= 5 else 0)

df_model = df_model.sort_values(by=['Store ID', 'Product ID', 'Date'])
df_model['Demand_Lag_1'] = df_model.groupby(['Store ID', 'Product ID'])['Demand'].shift(1)
df_model['Demand_Lag_7'] = df_model.groupby(['Store ID', 'Product ID'])['Demand'].shift(7)
df_model = df_model.dropna().reset_index(drop=True)
df_model = df_model.drop(columns=['Date'])

cat_cols = ['Store ID', 'Product ID', 'Category', 'Region', 'Weather Condition', 'Seasonality']
num_cols = ['Inventory Level', 'Price', 'Discount', 'Competitor Pricing', 'Promotion',
            'Epidemic', 'Day_of_Week', 'Month', 'Is_Weekend', 'Demand_Lag_1', 'Demand_Lag_7']

X = df_model[cat_cols + num_cols]
y = df_model['Demand']
print(f"Data shape: {X.shape}")

preprocessor = ColumnTransformer([
    ('cat', OrdinalEncoder(handle_unknown='use_encoded_value', unknown_value=-1), cat_cols),
    ('num', StandardScaler(), num_cols),
])

pipeline = Pipeline([
    ('preprocessor', preprocessor),
    ('model', RandomForestRegressor(n_estimators=100, random_state=123, n_jobs=-1)),
])

print("Training Random Forest (this may take a few minutes)...")
pipeline.fit(X, y)

joblib.dump(pipeline, MODEL_OUT)
print(f"Model saved to: {MODEL_OUT}")
print("Done! Backend can now load this model without PyCaret.")