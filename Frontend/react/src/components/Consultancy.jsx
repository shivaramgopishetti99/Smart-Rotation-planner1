import React from 'react'

export default function Consultancy(){
  const book = (item) => alert(`Booking started for: ${item}`)
  return (
    <section id="consultancy" className="card">
      <h2>Consultancy Services</h2>
      <p>Connect with agronomists for soil management, fertilizer guidance, and pest/disease advice.</p>
      <ul className="chips">
        <li>Soil</li>
        <li>Fertilizer</li>
        <li>Pest & Disease</li>
        <li>Seeds</li>
      </ul>
      <button className="btn" onClick={()=>window.location.hash='consultancy'}>Find Experts</button>
      <div className="mini-list">
        <div className="mini-item">
          <div>
            <strong>Dr. A. Sharma</strong>
            <div className="muted">Soil & Nutrients · Next slot: Today 5 PM</div>
          </div>
          <button className="btn small" onClick={()=>book('Consultation with Dr. Sharma')}>Book</button>
        </div>
        <div className="mini-item">
          <div>
            <strong>Ms. R. Devi</strong>
            <div className="muted">Pest/Disease · Next slot: Tomorrow 11 AM</div>
          </div>
          <button className="btn small" onClick={()=>book('Consultation with Ms. Devi')}>Book</button>
        </div>
      </div>
    </section>
  )
}
