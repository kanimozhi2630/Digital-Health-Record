from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.cluster import KMeans
from sklearn.linear_model import LogisticRegression
import requests

app = Flask(__name__)
CORS(app)

# Mock data generator in case DB is empty
def get_mock_data():
    return pd.DataFrame({
        'diseaseType': ['Flu', 'COVID', 'Malaria', 'Flu', 'Typhoid'] * 10,
        'district': ['Ernakulam', 'Trivandrum', 'Kozhikode', 'Ernakulam', 'Trivandrum'] * 10,
        'area': ['Aluva', 'City', 'Perambra', 'Aluva', 'Pala'] * 10,
        'cases': np.random.randint(1, 50, 50)
    })

@app.route('/predict', methods=['POST'])
def predict():
    try:
        # 1. Fetch data from Node.js API
        # response = requests.get('http://localhost:5000/api/ml/disease-data')
        # data = response.json()
        # df = pd.DataFrame(data)
        
        # For demonstration, use mock data if DB empty
        df = get_mock_data()

        # 2. Isolation Forest (Anomaly Detection)
        # Detecting unusual patterns in case numbers
        clf = IsolationForest(contamination=0.1, random_state=42)
        df['anomaly'] = clf.fit_predict(df[['cases']])
        anomalies = df[df['anomaly'] == -1].to_dict(orient='records')

        # 3. KMeans (Risk Classification)
        # Classifying areas into Low/Medium/High risk
        kmeans = KMeans(n_clusters=3, random_state=42)
        df['cluster'] = kmeans.fit_predict(df[['cases']])
        # Map clusters to risk levels
        centers = kmeans.cluster_centers_.flatten()
        sorted_indices = np.argsort(centers)
        risk_map = {sorted_indices[0]: 'Low', sorted_indices[1]: 'Medium', sorted_indices[2]: 'High'}
        df['risk_level'] = df['cluster'].map(risk_map)

        # 4. Logistic Regression (Suggested Areas for Camps)
        # Simple prediction: If cases > threshold, suggest camp
        df['target'] = (df['cases'] > 30).astype(int)
        X = pd.get_dummies(df[['district', 'diseaseType']])
        y = df['target']
        model = LogisticRegression()
        model.fit(X, y)
        
        predictions = model.predict(X)
        df['suggest_camp'] = predictions
        
        suggested_areas = df[df['suggest_camp'] == 1][['district', 'area', 'diseaseType']].drop_duplicates().to_dict(orient='records')

        return jsonify({
            'status': 'success',
            'anomalies': anomalies[:5],
            'risk_classification': df[['district', 'area', 'risk_level']].drop_duplicates().to_dict(orient='records')[:10],
            'suggested_camp_locations': suggested_areas[:5]
        })

    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

if __name__ == '__main__':
    app.run(port=5001, debug=True)
