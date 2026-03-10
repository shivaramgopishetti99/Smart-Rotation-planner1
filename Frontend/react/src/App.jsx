import React, { useState, useEffect } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import RotationPlanner from './pages/Planner'
import Rentals from './pages/Rentals'
import Consultancy from './pages/Consultancy'

function Home() {
  const [sensorData, setSensorData] = useState(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const fetchSensor = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/sensor-data')
        const json = await res.json()
        setConnected(json.connected)
        if (json.data) setSensorData(json.data)
      } catch {
        setConnected(false)
      }
    }
    fetchSensor()
    const interval = setInterval(fetchSensor, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <main className="container grid grid-3">
      <section className="card">
        <h2>Rotation Planner</h2>
        <p className="muted">AI crop recommendation with live sensor data.</p>
        <Link className="btn primary" to="/planner">Open</Link>
      </section>
      <section className="card">
        <h2>Equipment Rentals</h2>
        <p className="muted">Open the rentals page.</p>
        <Link className="btn" to="/rentals">Open</Link>
      </section>
      <section className="card">
        <h2>Consultancy Services</h2>
        <p className="muted">Open the consultancy page.</p>
        <Link className="btn" to="/consultancy">Open</Link>
      </section>
    </main>
  )
}

function HeroCard({ sensorData, connected }) {
  const getValue = (key, fallback) =>
    sensorData?.[key]?.value ?? fallback

  return (
    <div className="hero-card">
      <div className="hero-card-header">
        <span className="hero-card-title">📡 Live Sensor</span>
        <span className={`status-badge small ${connected ? 'connected' : 'disconnected'}`}>
          <span className="status-dot"></span>
          {connected ? 'Live' : 'Offline'}
        </span>
      </div>
      <div className="metric"><span>💧 Moisture</span><strong>{getValue('moisture', '—')}%</strong></div>
      <div className="metric"><span>🧪 pH</span><strong>{getValue('ph', '—')}</strong></div>
      <div className="metric"><span>🌡️ Temp</span><strong>{getValue('temperature', '—')}°C</strong></div>
      <div className="metric"><span>🟢 N</span><strong>{getValue('nitrogen', '—')} mg/kg</strong></div>
      <div className="metric"><span>🔵 P</span><strong>{getValue('phosphorus', '—')} mg/kg</strong></div>
      <div className="metric"><span>🟠 K</span><strong>{getValue('potassium', '—')} mg/kg</strong></div>
      <div className="metric"><span>⚡ EC</span><strong>{getValue('ec', '—')} µS/cm</strong></div>
    </div>
  )
}

export default function App() {
  const [sensorData, setSensorData] = useState(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const fetchSensor = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/sensor-data')
        const json = await res.json()
        setConnected(json.connected)
        if (json.data) setSensorData(json.data)
      } catch {
        setConnected(false)
      }
    }
    fetchSensor()
    const interval = setInterval(fetchSensor, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div>
      <header className="container header">
        <div className="brand">🌱 Smart Crop Platform</div>
        <nav className="nav">
          <Link to="/">Home</Link>
          <Link to="/planner">Rotation Planner</Link>
          <Link to="/rentals">Rentals</Link>
          <Link to="/consultancy">Consultancy</Link>
        </nav>
      </header>

      <section className="hero">
        <div className="container hero-inner">
          <div>
            <h1>Plan smarter. Grow sustainably.</h1>
            <p>AI-assisted crop rotation powered by real-time soil sensor data, equipment rentals, and expert consultancy.</p>
            <div className="cta-row">
              <Link className="btn primary" to="/planner">Get Rotation Plan</Link>
              <Link className="btn" to="/rentals">Find Equipment</Link>
              <Link className="btn" to="/consultancy">Book Expert</Link>
            </div>
          </div>
          <HeroCard sensorData={sensorData} connected={connected} />
        </div>
      </section>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/planner" element={<div className="container"><RotationPlanner /></div>} />
        <Route path="/rentals" element={<div className="container"><Rentals /></div>} />
        <Route path="/consultancy" element={<div className="container"><Consultancy /></div>} />
      </Routes>

      <footer className="footer">
        <div className="container">
          <span>© 2026 Smart Crop Platform</span>
          <span className="muted">Sustainable farming, made simple.</span>
        </div>
      </footer>
    </div>
  )
}
