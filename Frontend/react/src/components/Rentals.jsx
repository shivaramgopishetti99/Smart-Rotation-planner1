import React from 'react'

export default function Rentals(){
  const book = (item) => alert(`Booking started for: ${item}`)
  return (
    <section id="rentals" className="card">
      <h2>Equipment Rentals</h2>
      <p>Browse tractors, harvesters, and irrigation equipment. Check availability and book quickly.</p>
      <ul className="chips">
        <li>Tractors</li>
        <li>Harvesters</li>
        <li>Seeders</li>
        <li>Irrigation</li>
      </ul>
      <button className="btn" onClick={()=>window.location.hash='rentals'}>Explore Rentals</button>
      <div className="mini-list">
        <div className="mini-item">
          <div>
            <strong>50 HP Tractor</strong>
            <div className="muted">From ₹900/hr · Avail: Tomorrow</div>
          </div>
          <button className="btn small" onClick={()=>book('50 HP Tractor')}>Book</button>
        </div>
        <div className="mini-item">
          <div>
            <strong>Combine Harvester</strong>
            <div className="muted">From ₹4500/hr · Avail: 2 days</div>
          </div>
          <button className="btn small" onClick={()=>book('Combine Harvester')}>Book</button>
        </div>
      </div>
    </section>
  )
}
