import os
import json
from flask import Flask, render_template, request, flash, redirect, url_for, jsonify
import joblib
import pandas as pd
import numpy as np

app = Flask(__name__)
app.secret_key = 'xgboost-risk-prediction-2024-secret-key'

model = None
preprocessor = None
metadata = None
MODEL_PATH = 'artifacts/xgb_model.joblib'
PREPROCESSOR_PATH = 'artifacts/preprocess.joblib'
METADATA_PATH = 'artifacts/metadata.json'

def load_model():
    global model, preprocessor, metadata
    try:
        model = joblib.load(MODEL_PATH)
        preprocessor = joblib.load(PREPROCESSOR_PATH)
        with open(METADATA_PATH, 'r') as f:
            metadata = json.load(f)
        print("✓ XGBoost model loaded successfully!")
        print(f"✓ Features: {metadata['feature_cols']}")
        print(f"✓ Best threshold: {metadata['best_threshold']}")
    except Exception as e:
        print(f"✗ Error loading model: {e}")
        model = None
        preprocessor = None
        metadata = None

load_model()

def validate_xgboost_input(form_data):
    """Validasi input form untuk 8 fitur XGBoost"""
    errors = []
    
    # Field requirements
    required_fields = {
        'monthly_income': ('nomor', 0, None),
        'monthly_expense': ('nomor', 0, None),
        'age': ('nomor', 0, None),
        'has_smartphone': ('dropdown', [0, 1], None),
        'has_wallet': ('dropdown', [0, 1], None),
        'avg_wallet_balance': ('nomor', 0, None),
        'on_time_payment_ratio': ('ratio', 0, 1),
        'num_loans_taken': ('nomor', 0, None),
    }
    
    for field, (field_type, *constraints) in required_fields.items():
        value = form_data.get(field, '').strip()
        
        if not value:
            errors.append(f'{field} harus diisi.')
            continue
        
        try:
            if field_type == 'nomor':
                num_val = float(value)
                min_val = constraints[0]
                if num_val < min_val:
                    errors.append(f'{field} harus >= {min_val}.')
            elif field_type == 'dropdown':
                int_val = int(value)
                if int_val not in constraints[0]:
                    errors.append(f'{field} harus 0 atau 1.')
            elif field_type == 'ratio':
                float_val = float(value)
                if not (constraints[0] <= float_val <= constraints[1]):
                    errors.append(f'{field} harus antara {constraints[0]} dan {constraints[1]}.')
        except (ValueError, TypeError):
            errors.append(f'{field} harus berupa angka yang valid.')
    
    return errors

@app.route('/')
@app.route('/index')
def index():
    """Halaman home/landing"""
    return render_template('index.html')

@app.route('/about')
def about():
    """Halaman tentang metode"""
    return render_template('about.html')

@app.route('/eda')
def eda():
    """Halaman EDA visualisasi"""
    return render_template('eda.html')

@app.route('/model')
def model_results():
    """Halaman hasil model"""
    return render_template('model.html')

@app.route('/predict', methods=['GET', 'POST'])
def predict():
    """Halaman dan endpoint prediksi"""
    if request.method == 'GET':
        return render_template('predict.html', metadata=metadata, form_data={})
    
    # POST request - process prediction
    errors = validate_xgboost_input(request.form)
    
    if errors:
        return render_template('predict.html', 
                             metadata=metadata,
                             errors=errors,
                             form_data=request.form)
    
    if model is None or preprocessor is None:
        errors = ['Model belum dimuat. Silakan coba lagi nanti.']
        return render_template('predict.html',
                             metadata=metadata,
                             errors=errors,
                             form_data=request.form)
    
    try:
        # Prepare input data
        input_dict = {
            'monthly_income': float(request.form.get('monthly_income')),
            'monthly_expense': float(request.form.get('monthly_expense')),
            'age': float(request.form.get('age')),
            'has_smartphone': int(request.form.get('has_smartphone')),
            'has_wallet': int(request.form.get('has_wallet')),
            'avg_wallet_balance': float(request.form.get('avg_wallet_balance')),
            'on_time_payment_ratio': float(request.form.get('on_time_payment_ratio')),
            'num_loans_taken': int(request.form.get('num_loans_taken')),
        }
        
        # Create DataFrame
        df_input = pd.DataFrame([input_dict])
        
        # Preprocess
        X_preprocessed = preprocessor.transform(df_input)
        
        # Predict with probability
        prob_array = model.predict_proba(X_preprocessed)[0]  # [prob_class_0, prob_class_1]
        prob_1 = prob_array[1]
        
        # Get threshold from metadata
        threshold = metadata.get('best_threshold', 0.5)
        
        # Determine prediction based on threshold
        pred_class = 1 if prob_1 >= threshold else 0
        pred_label = 'High Risk' if pred_class == 1 else 'Low Risk'
        
        # Prepare explanation
        if pred_class == 1:
            explanation = 'Disarankan untuk melakukan verifikasi manual dan tindakan pencegahan risiko sebelum memberikan kredit.'
        else:
            explanation = 'Risiko kredit rendah berdasarkan pola data historis. Proses dapat dilanjutkan.'
        
        result = {
            'pred_class': pred_class,
            'pred_label': pred_label,
            'prob_1': round(prob_1 * 100, 2),
            'prob_0': round(prob_array[0] * 100, 2),
            'threshold': threshold,
            'explanation': explanation,
            'input_values': input_dict
        }
        
        return render_template('predict.html',
                             metadata=metadata,
                             result=result,
                             form_data=request.form)
    
    except Exception as e:
        print(f"Prediction error: {e}")
        errors = [f'Terjadi kesalahan saat prediksi: {str(e)}']
        return render_template('predict.html',
                             metadata=metadata,
                             errors=errors,
                             form_data=request.form)

@app.route('/contact', methods=['GET', 'POST'])
def contact():
    """Halaman kontak"""
    if request.method == 'POST':
        name = request.form.get('name', '').strip()
        email = request.form.get('email', '').strip()
        message = request.form.get('message', '').strip()
        
        if not name or not email or not message:
            flash('Mohon lengkapi semua field.', 'error')
            return redirect(url_for('contact'))
        
        flash('Pesan Anda berhasil dikirim! Terima kasih atas feedback Anda.', 'success')
        return redirect(url_for('contact'))
    
    return render_template('contact.html')

@app.route('/api/predict', methods=['POST'])
def api_predict():
    """API endpoint untuk prediksi (JSON)"""
    try:
        data = request.get_json()
        
        # Validate input
        required_fields = [
            'monthly_income', 'monthly_expense', 'age',
            'has_smartphone', 'has_wallet', 'avg_wallet_balance',
            'on_time_payment_ratio', 'num_loans_taken'
        ]
        
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        if model is None or preprocessor is None:
            return jsonify({'error': 'Model not loaded'}), 500
        
        # Prepare input
        input_dict = {field: data[field] for field in required_fields}
        df_input = pd.DataFrame([input_dict])
        
        # Preprocess and predict
        X_preprocessed = preprocessor.transform(df_input)
        prob_array = model.predict_proba(X_preprocessed)[0]
        prob_1 = prob_array[1]
        
        threshold = metadata.get('best_threshold', 0.5)
        pred_class = 1 if prob_1 >= threshold else 0
        
        return jsonify({
            'prediction': int(pred_class),
            'label': 'High Risk' if pred_class == 1 else 'Low Risk',
            'probability_1': round(prob_1, 4),
            'probability_0': round(prob_array[0], 4),
            'threshold': threshold,
            'confidence': round(max(prob_array) * 100, 2)
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
