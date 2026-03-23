from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import joblib
import os
import atexit

from modbus_reader import ModbusReader

app = Flask(__name__)
CORS(app)

# ── Modbus sensor setup ─────────────────────────────────────────────
sensor = ModbusReader(
    port='COM11',
    slave_id=44,
    baudrate=9600,
    bytesize=8,
    parity='N',
    stopbits=1,
    start_register=0,
    num_registers=7
)

# Connect and start background polling (every 2 seconds)
sensor.connect()
sensor.start_polling(interval=2)

# Clean up on shutdown
atexit.register(sensor.disconnect)


# ── Crop rotation ML model ──────────────────────────────────────────
class CropRotationModel:
    def __init__(self):
        self.model = None
        self.le_region = LabelEncoder()
        self.le_last_crop = LabelEncoder()
        self.le_target = LabelEncoder()
        self.is_trained = False
        self._train_model()

    def _train_model(self):
        import random

        regions = ['North', 'South', 'East', 'West']
        last_crops = ['Rice', 'Wheat', 'Maize', 'Pulses', 'Oilseeds']
        recommended_crops = ['Rice', 'Wheat', 'Maize', 'Pulses', 'Oilseeds', 'Millets']

        data = []
        for _ in range(500):
            region = random.choice(regions)
            last_crop = random.choice(last_crops)
            ph = round(random.uniform(4.5, 8.5), 1)
            moisture = random.randint(15, 45)
            nitrogen = random.randint(10, 120)
            phosphorus = random.randint(5, 80)
            potassium = random.randint(10, 150)
            recommended = random.choice(recommended_crops)

            data.append({
                'region': region,
                'last_crop': last_crop,
                'ph': ph,
                'moisture': moisture,
                'nitrogen': nitrogen,
                'phosphorus': phosphorus,
                'potassium': potassium,
                'recommended_crop': recommended
            })

        df = pd.DataFrame(data)

        # Explicitly fit encoders on all possibilities to avoid "unseen label" errors
        self.le_region.fit(regions)
        self.le_last_crop.fit(last_crops)
        self.le_target.fit(recommended_crops)

        df['region_encoded'] = self.le_region.transform(df['region'])
        df['last_crop_encoded'] = self.le_last_crop.transform(df['last_crop'])
        df['target_encoded'] = self.le_target.transform(df['recommended_crop'])

        # Keep track of feature names for prediction
        self.feature_names = ['region_encoded', 'last_crop_encoded', 'ph', 'moisture',
                             'nitrogen', 'phosphorus', 'potassium']
        
        X = df[self.feature_names]
        y = df['target_encoded']

        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.model.fit(X, y)
        self.is_trained = True

        print(f"Model trained with {len(df)} samples")
        print(f"Region labels: {self.le_region.classes_}")
        print(f"Last crop labels: {self.le_last_crop.classes_}")
        print(f"Target classes: {self.le_target.classes_}")

        joblib.dump(self.model, 'crop_model.pkl')
        joblib.dump(self.le_region, 'le_region.pkl')
        joblib.dump(self.le_last_crop, 'le_last_crop.pkl')
        joblib.dump(self.le_target, 'le_target.pkl')

    def predict(self, region, last_crop, ph, moisture,
                nitrogen=50, phosphorus=30, potassium=60):
        if not self.is_trained:
            print("Prediction failed: Model not trained")
            return None

        try:
            # Clean inputs
            region = str(region).strip()
            last_crop = str(last_crop).strip()

            region_encoded = self.le_region.transform([region])[0]
            last_crop_encoded = self.le_last_crop.transform([last_crop])[0]

            # Use DataFrame to avoid feature name warnings
            features = pd.DataFrame([[
                region_encoded, last_crop_encoded,
                ph, moisture, nitrogen, phosphorus, potassium
            ]], columns=self.feature_names)
            
            prediction = self.model.predict(features)[0]
            probabilities = self.model.predict_proba(features)[0]
            
            recommended_crop = self.le_target.inverse_transform([prediction])[0]

            proba_sorted = sorted(
                zip(self.le_target.classes_, probabilities),
                key=lambda x: x[1], reverse=True
            )

            recommendations = []
            for crop, prob in proba_sorted[:3]:
                # crop here is the label string because Target classes: ['Maize' 'Millets' ...]
                # Wait,proba_sorted zip(classes_, probabilities). classes_ are the strings.
                recommendations.append({
                    'crop': crop,
                    'confidence': round(prob * 100, 1)
                })

            return {
                'primary_recommendation': recommended_crop,
                'all_recommendations': recommendations,
                'model_confidence': round(max(probabilities) * 100, 1)
            }
        except Exception as e:
            print(f"Prediction error: {e} | Inputs: region='{region}', last_crop='{last_crop}', ph={ph}, moisture={moisture}")
            return None


# Initialize model
crop_model = CropRotationModel()


# ── API Endpoints ────────────────────────────────────────────────────

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'model_trained': crop_model.is_trained,
        'sensor_connected': sensor._connected
    })


@app.route('/api/sensor-data', methods=['GET'])
def get_sensor_data():
    """Return the latest reading from the 7-in-1 NPK sensor."""
    reading = sensor.get_latest()
    return jsonify(reading)


def generate_rotation_plan(region, current_recommendation, years=3):
    """
    Generate a multi-year crop rotation plan based on the first recommendation.
    Sequence logic: Cereals (Rice/Wheat) -> Legumes (Pulses) -> Others (Oilseeds/Millets)
    """
    categories = {
        'Cereals': ['Rice', 'Wheat', 'Maize'],
        'Legumes': ['Pulses'],
        'Others': ['Oilseeds', 'Millets']
    }
    
    # Get category of current recommendation
    def get_cat(crop):
        for cat, list in categories.items():
            if crop in list: return cat
        return 'Others'

    cat1 = get_cat(current_recommendation)
    
    plan = [
        {
            'year': 'Year 1 (Current)',
            'crop': current_recommendation,
            'reason': 'Optimal choice based on current soil parameters.'
        }
    ]

    # Simple circular sequence: Cereals -> Legumes -> Others -> Cereals
    sequence = ['Cereals', 'Legumes', 'Others']
    try:
        idx = sequence.index(cat1)
    except ValueError:
        idx = 2 # Default to Others

    prev_cat = cat1
    for i in range(2, years + 1):
        curr_cat = sequence[(idx + i - 1) % 3]
        crop = categories[curr_cat][0]
        if curr_cat == 'Legumes':
            reason = "Legumes fix nitrogen"
        elif curr_cat == 'Others':
            reason = "Breaks disease cycles"
        else:
            reason = "Restores nutrient balance"
            
        plan.append({
            'year': f'Year {i} (Future)',
            'crop': crop,
            'reason': reason + f" after {prev_cat}."
        })
        prev_cat = curr_cat

    return plan

@app.route('/api/sensor-predict', methods=['POST'])
def sensor_predict():
    """
    Read live sensor data and predict crop rotation.
    Expects JSON body: { "region": "...", "lastCrop": "..." }
    pH, moisture, N, P, K come from the sensor automatically.
    """
    try:
        data = request.get_json()

        required = ['region', 'lastCrop']
        for field in required:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        sensor_vals = sensor.get_prediction_values()
        if sensor_vals is None:
            return jsonify({'error': 'Sensor not connected or no readings available'}), 503

        result = crop_model.predict(
            region=data['region'],
            last_crop=data['lastCrop'],
            ph=sensor_vals['ph'],
            moisture=sensor_vals['moisture'],
            nitrogen=sensor_vals['nitrogen'],
            phosphorus=sensor_vals['phosphorus'],
            potassium=sensor_vals['potassium']
        )

        if result is None:
            return jsonify({'error': 'Model prediction failed'}), 500

        insights = generate_insights(
            data['region'], data['lastCrop'],
            sensor_vals['ph'], sensor_vals['moisture'],
            result['primary_recommendation']
        )
        result['insights'] = insights
        result['sensor_data'] = sensor_vals
        
        # Add multi-year plan
        years = int(data.get('years', 3))
        result['rotation_plan'] = generate_rotation_plan(data['region'], result['primary_recommendation'], years)

        return jsonify(result)

    except Exception as e:
        return jsonify({'error': f'Sensor prediction failed: {str(e)}'}), 500


@app.route('/api/predict', methods=['POST'])
def predict_crop():
    """Manual prediction (existing endpoint, now also accepts N/P/K)."""
    try:
        data = request.get_json()

        required_fields = ['region', 'lastCrop', 'ph', 'moisture']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        region = data['region']
        last_crop = data['lastCrop']
        ph = float(data['ph'])
        moisture = float(data['moisture'])
        nitrogen = float(data.get('nitrogen', 50))
        phosphorus = float(data.get('phosphorus', 30))
        potassium = float(data.get('potassium', 60))

        if ph < 4 or ph > 9:
            return jsonify({'error': 'pH must be between 4 and 9'}), 400
        if moisture < 0 or moisture > 100:
            return jsonify({'error': 'Moisture must be between 0 and 100'}), 400

        result = crop_model.predict(region, last_crop, ph, moisture,
                                    nitrogen, phosphorus, potassium)

        if result is None:
            return jsonify({'error': 'Model prediction failed'}), 500

        insights = generate_insights(region, last_crop, ph, moisture,
                                     result['primary_recommendation'])
        result['insights'] = insights
        
        # Add multi-year plan
        years = int(data.get('years', 3))
        result['rotation_plan'] = generate_rotation_plan(region, result['primary_recommendation'], years)

        return jsonify(result)

    except Exception as e:
        return jsonify({'error': f'Prediction failed: {str(e)}'}), 500


def generate_insights(region, last_crop, ph, moisture, recommended_crop):
    insights = []

    if ph < 5.5:
        insights.append("Soil is acidic. Consider adding lime to improve pH.")
    elif ph > 7.5:
        insights.append("Soil is alkaline. Consider adding sulfur or organic matter.")
    else:
        insights.append("Soil pH is optimal for most crops.")

    if moisture < 20:
        insights.append("Low moisture detected. Consider drought-resistant crops or irrigation.")
    elif moisture > 40:
        insights.append("High moisture. Good for rice but watch for waterlogging.")

    if last_crop == recommended_crop:
        insights.append("Warning: Same crop recommended. Consider diversification for soil health.")

    region_advice = {
        'North': "Consider wheat and pulses in winter, maize in summer.",
        'South': "Good for rice and tropical crops year-round.",
        'East': "Coastal conditions suit rice and vegetables.",
        'West': "Arid conditions favor millets and drought-resistant crops."
    }
    insights.append(region_advice.get(region, "Follow local agricultural guidelines."))

    return insights


if __name__ == '__main__':
    app.run(debug=False, host='0.0.0.0', port=5000)
