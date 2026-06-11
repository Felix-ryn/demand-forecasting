from flask import Flask, jsonify, request
from flask_cors import CORS
import pandas as pd
import os

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FORECAST_CSV = os.path.join(BASE_DIR, '..', '..', 'forecast_30_days.csv')
MODEL_PATH = os.path.join(BASE_DIR, '..', 'Demand_Forecasting', 'rf_demand_pipeline.pkl')

try:
    df_forecast = pd.read_csv(FORECAST_CSV)
    df_forecast['Date'] = pd.to_datetime(df_forecast['Date'])
    df_forecast['Predicted Demand'] = df_forecast['Predicted Demand'].astype(float).round(2)
    print(f"[OK] Data forecast dimuat: {len(df_forecast)} records")
except Exception as e:
    print(f"[ERROR] Gagal memuat data: {e}")
    df_forecast = pd.DataFrame()


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'records': int(len(df_forecast))})


@app.route('/api/summary', methods=['GET'])
def get_summary():
    if df_forecast.empty:
        return jsonify({'error': 'Data tidak tersedia'}), 500
    return jsonify({
        'total_stores': int(df_forecast['Store ID'].nunique()),
        'total_products': int(df_forecast['Product ID'].nunique()),
        'avg_demand': round(float(df_forecast['Predicted Demand'].mean()), 2),
        'max_demand': round(float(df_forecast['Predicted Demand'].max()), 2),
        'min_demand': round(float(df_forecast['Predicted Demand'].min()), 2),
        'date_start': df_forecast['Date'].min().strftime('%Y-%m-%d'),
        'date_end': df_forecast['Date'].max().strftime('%Y-%m-%d'),
        'total_records': int(len(df_forecast)),
    })


@app.route('/api/stores', methods=['GET'])
def get_stores():
    return jsonify(sorted(df_forecast['Store ID'].unique().tolist()))


@app.route('/api/products', methods=['GET'])
def get_products():
    store_id = request.args.get('store_id')
    df = df_forecast if not store_id else df_forecast[df_forecast['Store ID'] == store_id]
    return jsonify(sorted(df['Product ID'].unique().tolist()))


@app.route('/api/forecast', methods=['GET'])
def get_forecast():
    store_id = request.args.get('store_id')
    product_id = request.args.get('product_id')
    df = df_forecast.copy()
    if store_id:
        df = df[df['Store ID'] == store_id]
    if product_id:
        df = df[df['Product ID'] == product_id]
    df = df.sort_values('Date')
    df['Date'] = df['Date'].dt.strftime('%Y-%m-%d')
    return jsonify(df.to_dict(orient='records'))


@app.route('/api/trend', methods=['GET'])
def get_trend():
    store_id = request.args.get('store_id')
    product_id = request.args.get('product_id')
    df = df_forecast.copy()
    if store_id:
        df = df[df['Store ID'] == store_id]
    if product_id:
        df = df[df['Product ID'] == product_id]
    trend = df.groupby('Date')['Predicted Demand'].mean().reset_index()
    trend = trend.sort_values('Date')
    trend['Date'] = trend['Date'].dt.strftime('%Y-%m-%d')
    trend['Predicted Demand'] = trend['Predicted Demand'].round(2)
    return jsonify(trend.to_dict(orient='records'))


@app.route('/api/store-summary', methods=['GET'])
def get_store_summary():
    summary = (
        df_forecast.groupby('Store ID')['Predicted Demand']
        .agg(['mean', 'max', 'min', 'sum'])
        .reset_index()
    )
    summary.columns = ['store_id', 'avg_demand', 'max_demand', 'min_demand', 'total_demand']
    summary = summary.round(2)
    return jsonify(summary.to_dict(orient='records'))


@app.route('/api/product-summary', methods=['GET'])
def get_product_summary():
    store_id = request.args.get('store_id')
    df = df_forecast if not store_id else df_forecast[df_forecast['Store ID'] == store_id]
    summary = df.groupby('Product ID')['Predicted Demand'].mean().reset_index()
    summary.columns = ['product_id', 'avg_demand']
    summary = summary.sort_values('avg_demand', ascending=False).round(2)
    return jsonify(summary.to_dict(orient='records'))


@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        import joblib
    except ImportError:
        return jsonify({'error': 'joblib tidak terinstall. Jalankan: pip install joblib'}), 503

    if not os.path.exists(MODEL_PATH):
        return jsonify({'error': f'File model tidak ditemukan: {MODEL_PATH}'}), 404

    try:
        model = joblib.load(MODEL_PATH)
        data = request.get_json()
        day_of_week = int(data.get('day_of_week', 1))
        df_input = pd.DataFrame([{
            'Store ID': data.get('store_id', 'S001'),
            'Product ID': data.get('product_id', 'P0001'),
            'Category': data.get('category', 'Electronics'),
            'Region': data.get('region', 'North'),
            'Inventory Level': float(data.get('inventory_level', 150)),
            'Price': float(data.get('price', 75.0)),
            'Discount': float(data.get('discount', 10)),
            'Competitor Pricing': float(data.get('competitor_pricing', 80.0)),
            'Promotion': int(data.get('promotion', 0)),
            'Weather Condition': data.get('weather_condition', 'Sunny'),
            'Seasonality': data.get('seasonality', 'Summer'),
            'Epidemic': int(data.get('epidemic', 0)),
            'Day_of_Week': day_of_week,
            'Month': int(data.get('month', 6)),
            'Is_Weekend': 1 if day_of_week >= 5 else 0,
            'Demand_Lag_1': float(data.get('demand_lag_1', 100)),
            'Demand_Lag_7': float(data.get('demand_lag_7', 100)),
        }])
        prediction = model.predict(df_input)
        return jsonify({'predicted_demand': round(float(prediction[0]), 2)})
    except Exception as e:
        return jsonify({'error': f'Prediksi gagal: {str(e)}. Pastikan sklearn versi yang sama dengan saat training.'}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5000, host='0.0.0.0')
