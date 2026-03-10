import React, { useState } from 'react'

export default function Rentals(){
  const [showOwnerMsg, setShowOwnerMsg] = useState(false)
  
  const rentalItems = [
    {
      id: 1,
      name: 'John Deere Harvester',
      owner: 'Ramesh',
      contact: '9698588575',
      price: '5000',
      type: 'harvester',
      image: 'https://img.freepik.com/free-photo/combine-harvester-working-field-sunset_181624-24263.jpg?w=900&t=st=1676543210~exp=1676543810~hmac=abc123'
    },
    {
      id: 2,
      name: 'Mahindra Tractor',
      owner: 'Suresh',
      contact: '6958755775',
      price: '2000',
      type: 'tractor',
      image: 'https://img.freepik.com/free-photo/agricultural-tractor-working-field_23-2148546147.jpg?w=900&t=st=1676543220~exp=1676543820~hmac=def456'
    }
  ]

  return (
    <div className="container" style={{marginTop: 16}}>
      <div className="card">
        <h2>Equipment Rentals</h2>
        <p>Available equipment for rent in your area:</p>
        
        <div className="rental-grid">
          {rentalItems.map(item => (
            <div key={item.id} className="rental-card">
              <div className="rental-image">
                <img src={item.image} alt={item.name} style={{width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px 8px 0 0'}} />
              </div>
              <div className="rental-details" style={{padding: '16px'}}>
                <h3>{item.name}</h3>
                <p><strong>Owner:</strong> {item.owner}</p>
                <p><strong>Contact:</strong> {item.contact}</p>
                <p><strong>Price:</strong> ₹{item.price} / day</p>
                <button 
                  className="btn primary" 
                  style={{width: '100%', marginTop: '12px'}}
                  onClick={() => window.open(`tel:${item.contact}`)}
                >
                  Call Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{marginTop: '24px'}}>
        <h3>Want to list your equipment?</h3>
        <div style={{marginTop:12, display:'flex', gap:12, flexWrap:'wrap'}}>
          <button className="btn primary" onClick={()=>setShowOwnerMsg(v=>!v)}>
            Add your machine
          </button>
        </div>

        {showOwnerMsg && (
          <div className="result" style={{marginTop:12}}>
            <h4>List your machine on Rentals</h4>
            <p>
              Please email the following to <a href="mailto:rentalservice@gmail.com">rentalservice@gmail.com</a>:
            </p>
            <ul>
              <li>Vehicle RC (registration certificate)</li>
              <li>Vehicle ownership documents</li>
              <li>Insurance details (policy and validity)</li>
              <li>Your contact details and location</li>
              <li>Photos of the machine (front/side/serial)</li>
            </ul>
            <p className="muted small">We will verify and update your profile in the Rentals service.</p>
          </div>
        )}
      </div>

      <style>{`
        .rental-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 24px;
          margin: 24px 0;
        }
        .rental-card {
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          overflow: hidden;
          transition: transform 0.2s;
        }
        .rental-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        @media (max-width: 768px) {
          .rental-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}
