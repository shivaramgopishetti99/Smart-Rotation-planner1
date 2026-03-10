import React, { useState } from 'react'

const consultants = [
  {
    id: 1,
    name: 'Dr. Ramesh Kumar',
    verification: 'Telangana Agriculture Department',
    experience: '15 Years',
    specialization: 'Soil Health & Fertilizer Management',
    contact: '+91 98765 43210',
    fees: {
      phone: '₹100',
      video: '₹200',
      field: '₹600'
    }
  },
  {
    id: 2,
    name: 'Ms. Anitha Reddy',
    verification: 'Krishi Vigyan Kendra (KVK)',
    experience: '8 Years',
    specialization: 'Pest & Disease Management',
    contact: '+91 91234 56789',
    fees: {
      phone: '₹100',
      video: '₹150',
      field: '₹500'
    }
  },
  {
    id: 3,
    name: 'Mr. Srinivas Rao',
    verification: 'PJTSAU',
    experience: '12 Years',
    specialization: 'Crop Planning & Rotation',
    contact: '+91 99887 66554',
    fees: {
      phone: '₹150',
      video: '₹250',
      field: '₹700'
    }
  },
  {
    id: 4,
    name: 'Dr. Lakshmi Devi',
    verification: 'Government Certified Agricultural Officer',
    experience: '20 Years',
    specialization: 'Crop Disease Detection',
    contact: '+91 90123 45678',
    fees: {
      phone: '₹150',
      video: '₹300',
      field: '₹800'
    }
  }
]

export default function Consultancy(){
  const [showConsultantMsg, setShowConsultantMsg] = useState(false)
  
  return (
    <div className="container" style={{marginTop: 16}}>
      <div className="card">
        <h2>Expert Agricultural Consultants</h2>
        <p className="muted">Book consultations with verified agricultural experts</p>
        
        <div className="consultants-grid">
          {consultants.map(consultant => (
            <div key={consultant.id} className="consultant-card">
              <div className="consultant-header">
                <h3>{consultant.name}</h3>
                <span className="verification-badge">
                  <span style={{color: 'green'}}>✔</span> {consultant.verification}
                </span>
              </div>
              
              <div className="consultant-details">
                <p><strong>Experience:</strong> {consultant.experience}</p>
                <p><strong>Specialization:</strong> {consultant.specialization}</p>
                
                <div className="contact-section">
                  <p><strong>Call for Booking:</strong></p>
                  <a href={`tel:${consultant.contact}`} className="contact-number">
                    📞 {consultant.contact}
                  </a>
                </div>
                
                <div className="fees-section">
                  <p><strong>Consultation Fees:</strong></p>
                  <ul>
                    <li>Phone Call: {consultant.fees.phone}</li>
                    <li>Video Call: {consultant.fees.video}</li>
                    <li>Field Visit: {consultant.fees.field}</li>
                  </ul>
                </div>
                
                <p className="note">
                  <small>🕒 Please call and book your available time slot before consultation.</small>
                </p>
                
                <button 
                  className="btn primary"
                  onClick={() => window.open(`tel:${consultant.contact}`)}
                  style={{width: '100%', marginTop: '12px'}}
                >
                  Call to Book Appointment
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{marginTop: '24px'}}>
        <h3>Want to Join as a Consultant?</h3>
        <div style={{marginTop:12, display:'flex', gap:12, flexWrap:'wrap'}}>
          <button className="btn primary" onClick={()=>setShowConsultantMsg(v=>!v)}>
            Join as Consultant
          </button>
        </div>

        {showConsultantMsg && (
          <div className="result" style={{marginTop:12}}>
            <h4>Become a Consultant</h4>
            <p>
              Please email your details to <a href="mailto:rentalservice@gmail.com">rentalservice@gmail.com</a>:
            </p>
            <ul>
              <li>Government-issued ID and address proof</li>
              <li>Agronomy qualification certificates or experience documents</li>
              <li>Areas of expertise (soil, fertilizer, pest & disease, seeds, etc.)</li>
              <li>Preferred consultation modes (chat/voice/video) and rates</li>
              <li>Availability schedule</li>
              <li>Contact information</li>
            </ul>
            <p className="muted small">We will verify your documents and update your consultant profile.</p>
          </div>
        )}
      </div>

      <style jsx>{`
        .consultants-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 24px;
          margin: 24px 0;
        }
        .consultant-card {
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 16px;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .consultant-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        .consultant-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 12px;
          flex-wrap: wrap;
          gap: 8px;
        }
        .verification-badge {
          font-size: 0.9em;
          color: #666;
          background: #f5f5f5;
          padding: 2px 8px;
          border-radius: 12px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .consultant-details {
          margin-top: 12px;
        }
        .contact-section {
          margin: 16px 0;
          padding: 12px;
          background: #f8f9fa;
          border-radius: 6px;
        }
        .contact-number {
          display: inline-block;
          margin-top: 6px;
          padding: 8px 12px;
          background: #e3f2fd;
          border-radius: 6px;
          color: #1976d2;
          text-decoration: none;
          font-weight: 500;
        }
        .fees-section {
          margin: 16px 0;
        }
        .fees-section ul {
          margin: 8px 0 0 20px;
          padding: 0;
        }
        .note {
          color: #666;
          font-size: 0.9em;
          margin: 12px 0 0;
        }
        @media (max-width: 768px) {
          .consultants-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}
