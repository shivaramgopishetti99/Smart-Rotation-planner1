import React, { useState, useEffect } from 'react'

export default function Planner() {
  const [formData, setFormData] = useState({
    region: '',
    lastCrop: '',
    years: '3'
  })
  const [sensorData, setSensorData] = useState(null)
  const [sensorConnected, setSensorConnected] = useState(false)
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Poll sensor data every 3 seconds
  useEffect(() => {
    const fetchSensor = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/sensor-data')
        const json = await res.json()
        setSensorConnected(json.connected)
        if (json.data) {
          setSensorData(json.data)
        }
      } catch {
        setSensorConnected(false)
      }
    }
    fetchSensor()
    const interval = setInterval(fetchSensor, 3000)
    return () => clearInterval(interval)
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  // Manual prediction (user can override sensor values)
  const handleManualSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setPrediction(null)

    try {
      const response = await fetch('http://localhost:5000/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          ph: sensorData?.ph?.value ?? 6.5,
          moisture: sensorData?.moisture?.value ?? 20,
          nitrogen: sensorData?.nitrogen?.value ?? 50,
          phosphorus: sensorData?.phosphorus?.value ?? 30,
          potassium: sensorData?.potassium?.value ?? 60
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Prediction failed')
      }

      const result = await response.json()
      setPrediction(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Sensor-based prediction (auto uses sensor values)
  const handleSensorPredict = async () => {
    if (!formData.region || !formData.lastCrop) {
      setError('Please select Region and Last Crop first')
      return
    }
    setLoading(true)
    setError('')
    setPrediction(null)

    try {
      const response = await fetch('http://localhost:5000/api/sensor-predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          region: formData.region,
          lastCrop: formData.lastCrop,
          years: formData.years
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Sensor prediction failed')
      }

      const result = await response.json()
      setPrediction(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const sensorFields = [
    { key: 'moisture', icon: '💧', color: '#3b82f6' },
    { key: 'temperature', icon: '🌡️', color: '#ef4444' },
    { key: 'ec', icon: '⚡', color: '#f59e0b' },
    { key: 'ph', icon: '🧪', color: '#8b5cf6' },
    { key: 'nitrogen', icon: '🟢', color: '#22c55e' },
    { key: 'phosphorus', icon: '🔵', color: '#0ea5e9' },
    { key: 'potassium', icon: '🟠', color: '#f97316' },
  ]

  return (
    <div style={{ marginTop: 16 }}>
      {/* Live Sensor Panel */}
      <div className="card sensor-panel">
        <div className="sensor-header">
          <h2>📡 Live Sensor Data</h2>
          <span className={`status-badge ${sensorConnected ? 'connected' : 'disconnected'}`}>
            <span className="status-dot"></span>
            {sensorConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
        <p className="muted" style={{ margin: '4px 0 16px' }}>
          7-in-1 NPK Sensor — COM3 — Real-time readings
        </p>

        <div className="sensor-grid">
          {sensorFields.map(({ key, icon, color }) => {
            const val = sensorData?.[key]
            return (
              <div className="sensor-card" key={key} style={{ '--accent': color }}>
                <div className="sensor-icon">{icon}</div>
                <div className="sensor-info">
                  <span className="sensor-label">{val?.label ?? key}</span>
                  <span className="sensor-value">
                    {val ? `${val.value}` : '—'}
                    <small className="sensor-unit">{val?.unit ?? ''}</small>
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Prediction Form */}
      <div className="card" style={{ marginTop: 16 }}>
        <h2>🌾 Crop Rotation Prediction</h2>
        <p className="muted">
          Select region &amp; last crop, then predict using live sensor data or manual values.
        </p>

        <form onSubmit={handleManualSubmit} className="form-grid">
          <label>
            Region
            <select name="region" value={formData.region} onChange={handleChange} required>
              <option value="">Select...</option>
              <option value="North">North</option>
              <option value="South">South</option>
              <option value="East">East</option>
              <option value="West">West</option>
            </select>
          </label>

          <label>
            Last Crop
            <select name="lastCrop" value={formData.lastCrop} onChange={handleChange} required>
              <option value="">Select...</option>
              <option value="Rice">Rice</option>
              <option value="Wheat">Wheat</option>
              <option value="Maize">Maize</option>
              <option value="Pulses">Pulses</option>
              <option value="Oilseeds">Oilseeds</option>
            </select>
          </label>

          <label>
            Rotation Duration
            <select name="years" value={formData.years} onChange={handleChange} required>
              <option value="2">2 Years</option>
              <option value="3">3 Years</option>
              <option value="4">4 Years</option>
              <option value="5">5 Years</option>
            </select>
          </label>
        </form>

        <div className="predict-buttons">
          <button
            type="button"
            className="btn primary full"
            onClick={handleSensorPredict}
            disabled={loading || !sensorConnected}
          >
            {loading ? 'Predicting…' : '📡 Predict from Live Sensor'}
          </button>
          <button
            type="submit"
            className="btn full"
            onClick={handleManualSubmit}
            disabled={loading}
          >
            {loading ? 'Predicting…' : '✏️ Predict with Current Values'}
          </button>
        </div>

        {!sensorConnected && (
          <div className="notice" style={{ marginTop: 12 }}>
            ⚠️ Sensor not connected. "Predict from Live Sensor" is disabled. You can still use manual prediction.
          </div>
        )}
      </div>

      {error && (
        <div className="notice error" style={{ marginTop: 16 }}>
          {error}
        </div>
      )}

      {prediction && (
        <div className="card result" style={{ marginTop: 16 }}>
          <h3>🎯 AI-Recommended Rotation</h3>

          <div className="result-grid">
            <div className="metric highlight">
              <span>Primary Recommendation</span>
              <strong>{prediction.primary_recommendation}</strong>
            </div>
            <div className="metric">
              <span>Model Confidence</span>
              <strong>{prediction.model_confidence}%</strong>
            </div>
          </div>

          {prediction.sensor_data && (
            <div className="sensor-used">
              <h4>📊 Sensor Values Used</h4>
              <div className="sensor-used-grid">
                <span>pH: <b>{prediction.sensor_data.ph}</b></span>
                <span>Moisture: <b>{prediction.sensor_data.moisture}%</b></span>
                <span>N: <b>{prediction.sensor_data.nitrogen} mg/kg</b></span>
                <span>P: <b>{prediction.sensor_data.phosphorus} mg/kg</b></span>
                <span>K: <b>{prediction.sensor_data.potassium} mg/kg</b></span>
              </div>
            </div>
          )}

          <h4>Top 3 Recommendations</h4>
          <ol>
            {prediction.all_recommendations.map((rec, index) => (
              <li key={index}>
                <strong>{rec.crop}</strong> — {rec.confidence}% confidence
              </li>
            ))}
          </ol>

          <h4>Agricultural Insights</h4>
          <ul>
            {prediction.insights.map((insight, index) => (
              <li key={index}>{insight}</li>
            ))}
          </ul>

          {prediction.rotation_plan && prediction.rotation_plan.length > 0 && (
            <>
              <h4 style={{ marginTop: 24 }}>🗓️ {prediction.rotation_plan.length}-Year Rotation Plan</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {prediction.rotation_plan.map((step, idx) => (
                  <div key={idx} style={{ padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', borderLeft: '4px solid #3b82f6' }}>
                    <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{step.year}: <span style={{ color: '#3b82f6' }}>{step.crop}</span></div>
                    <div style={{ fontSize: '0.9em', opacity: 0.8 }}>{step.reason}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
