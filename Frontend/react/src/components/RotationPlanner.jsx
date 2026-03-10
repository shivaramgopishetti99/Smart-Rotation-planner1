import React, { useState } from 'react'

export default function RotationPlanner(){
  const [soilMoisture, setSoilMoisture] = useState('')
  const [soilTemp, setSoilTemp] = useState('')
  const [soilPh, setSoilPh] = useState('')
  const [nitrogen, setNitrogen] = useState('')
  const [phosphorus, setPhosphorus] = useState('')
  const [potassium, setPotassium] = useState('')
  const [airTemp, setAirTemp] = useState('')
  const [humidity, setHumidity] = useState('')
  const [rainfall, setRainfall] = useState('')
  const [season, setSeason] = useState('')
  const [previousCrop, setPreviousCrop] = useState('')
  const [rotationHistory, setRotationHistory] = useState('')
  const [previousYield, setPreviousYield] = useState('')
  const [landArea, setLandArea] = useState('')
  const [irrigationType, setIrrigationType] = useState('')
  const [waterAvailability, setWaterAvailability] = useState('')
  const [pestIndicators, setPestIndicators] = useState('')
  const [fertilizerHistory, setFertilizerHistory] = useState('')
  const [weatherForecast, setWeatherForecast] = useState('')
  const [preference, setPreference] = useState('')

  const onSubmit = (e) => {
    e.preventDefault()
  }

  return (
    <section id="planner" className="card">
      <h2>Rotation Planner</h2>
      <p>Provide the following inputs to generate crop rotation recommendations.</p>
      <form onSubmit={onSubmit} className="form-grid">
        <label>
          Soil Moisture (%)
          <input type="number" step="1" min="0" max="100" placeholder="e.g., 20" value={soilMoisture} onChange={e=>setSoilMoisture(e.target.value)} />
        </label>
        <label>
          Soil Temperature (°C)
          <input type="number" step="0.1" placeholder="e.g., 24" value={soilTemp} onChange={e=>setSoilTemp(e.target.value)} />
        </label>
        <label>
          Soil pH
          <input type="number" step="0.1" min="4" max="9" placeholder="e.g., 6.5" value={soilPh} onChange={e=>setSoilPh(e.target.value)} />
        </label>
        <label>
          Nitrogen (N)
          <input type="number" step="0.1" placeholder="e.g., 40" value={nitrogen} onChange={e=>setNitrogen(e.target.value)} />
        </label>
        <label>
          Phosphorus (P)
          <input type="number" step="0.1" placeholder="e.g., 20" value={phosphorus} onChange={e=>setPhosphorus(e.target.value)} />
        </label>
        <label>
          Potassium (K)
          <input type="number" step="0.1" placeholder="e.g., 30" value={potassium} onChange={e=>setPotassium(e.target.value)} />
        </label>
        <label>
          Air Temperature (°C)
          <input type="number" step="0.1" placeholder="e.g., 30" value={airTemp} onChange={e=>setAirTemp(e.target.value)} />
        </label>
        <label>
          Humidity (%)
          <input type="number" step="1" min="0" max="100" placeholder="e.g., 60" value={humidity} onChange={e=>setHumidity(e.target.value)} />
        </label>
        <label>
          Rainfall (mm)
          <input type="number" step="0.1" placeholder="e.g., 15" value={rainfall} onChange={e=>setRainfall(e.target.value)} />
        </label>
        <label>
          Season
          <select value={season} onChange={e=>setSeason(e.target.value)}>
            <option value="">Select...</option>
            <option value="Kharif">Kharif</option>
            <option value="Rabi">Rabi</option>
            <option value="Zaid">Zaid</option>
          </select>
        </label>
        <label>
          Previous Crop Grown
          <select value={previousCrop} onChange={e=>setPreviousCrop(e.target.value)}>
            <option value="">Select...</option>
            <option>Rice</option>
            <option>Wheat</option>
            <option>Maize</option>
            <option>Pulses</option>
            <option>Oilseeds</option>
            <option>Cotton</option>
            <option>Sugarcane</option>
            <option>Vegetables</option>
          </select>
        </label>
        <label>
          Crop Rotation History
          <textarea rows="3" placeholder="e.g., Kharif: Rice → Rabi: Wheat → Zaid: Vegetables" value={rotationHistory} onChange={e=>setRotationHistory(e.target.value)} />
        </label>
        <label>
          Previous Yield
          <input type="number" step="0.1" placeholder="e.g., 2.5" value={previousYield} onChange={e=>setPreviousYield(e.target.value)} />
        </label>
        <label>
          Land Area
          <input type="number" step="0.01" placeholder="e.g., 1.5 (acre/ha)" value={landArea} onChange={e=>setLandArea(e.target.value)} />
        </label>
        <label>
          Irrigation Type
          <select value={irrigationType} onChange={e=>setIrrigationType(e.target.value)}>
            <option value="">Select...</option>
            <option>Rainfed</option>
            <option>Drip</option>
            <option>Sprinkler</option>
            <option>Flood</option>
            <option>Canal</option>
          </select>
        </label>
        <label>
          Water Availability
          <select value={waterAvailability} onChange={e=>setWaterAvailability(e.target.value)}>
            <option value="">Select...</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
        </label>
        <label>
          Pest and Disease Indicators
          <select value={pestIndicators} onChange={e=>setPestIndicators(e.target.value)}>
            <option value="">Select...</option>
            <option>None</option>
            <option>Leaf spots</option>
            <option>Stem borer</option>
            <option>Rust</option>
            <option>Blight</option>
            <option>Aphids</option>
            <option>Other</option>
          </select>
        </label>
        <label>
          Fertilizer Usage History
          <select value={fertilizerHistory} onChange={e=>setFertilizerHistory(e.target.value)}>
            <option value="">Select...</option>
            <option>Organic</option>
            <option>Chemical</option>
            <option>Mixed</option>
            <option>Minimal</option>
          </select>
        </label>
        <label>
          Weather Forecast Data
          <select value={weatherForecast} onChange={e=>setWeatherForecast(e.target.value)}>
            <option value="">Select...</option>
            <option>Normal</option>
            <option>Heatwave risk</option>
            <option>Heavy rainfall risk</option>
            <option>Drought risk</option>
            <option>Frost risk</option>
          </select>
        </label>
        <label>
          Farmer Preference / Market Demand
          <select value={preference} onChange={e=>setPreference(e.target.value)}>
            <option value="">Select...</option>
            <option>High-demand cash crops</option>
            <option>Staple grains</option>
            <option>Pulses/Legumes</option>
            <option>Oilseeds</option>
            <option>Fodder</option>
          </select>
        </label>
        <button type="submit" className="btn primary full">Save Inputs</button>
      </form>
    </section>
  )
}
