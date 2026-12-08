import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    async function fetchHubs() {
      try {
        const response = await fetch(`${API_BASE_URL}/hubs`);
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Failed to load hubs');
        }
        setHubs(result.data || []);
        const firstOperational = (result.data || []).find((hub) => hub.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        }
      } catch (err) {
        setError(err.message || 'Unable to load courier hubs.');
      } finally {
        setHubsLoading(false);
      }
    }

    fetchHubs();
  }, []);

  const numericWeight = Number(weightKg);
  const isWeightValid =
    weightKg !== '' && !Number.isNaN(numericWeight) && numericWeight >= 0.1 && numericWeight <= 30;
  const baseCharge = 50;
  const weightCharge = isWeightValid ? Math.round(20 * numericWeight * 100) / 100 : 0;
  const estimatedCharge = isWeightValid
    ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
    : null;

  const selectedHub = hubs.find((hub) => hub._id === originHubId);

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    setError('');
    setBookedParcel(null);

    if (!originHubId) {
      setError('Please select an operational origin hub.');
      return;
    }

    if (!destinationCity.trim()) {
      setError('Please enter a destination city.');
      return;
    }

    if (!isWeightValid) {
      setError('Weight must be between 0.1 and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to book parcel');
      }

      setBookedParcel(result.data);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      setError(err.message || 'Failed to submit booking.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-container">
      <div className="breadcrumb">Dashboard / Book Parcel</div>

      <div className="dashboard-header">
        <div>
          <h1>Book a Parcel</h1>
          <p className="page-subtitle">
            Dispatch from an active SwiftParcel hub with instant server-verified pricing
          </p>
        </div>
        <Link to="/my-parcels" className="btn-secondary">
          Back to My Parcels
        </Link>
      </div>

      <div className="book-layout">
        <div className="card">
          <h2 className="card-section-title">Shipment Details</h2>

          {error && <div className="alert alert-error">{error}</div>}

          {bookedParcel && (
            <div className="booking-success-card">
              <div className="booking-success-top">
                <span className="success-check">Confirmed</span>
                <strong>Parcel Booked Successfully</strong>
              </div>
              <div className="booking-success-grid">
                <div>
                  <span className="parcel-label">Tracking ID</span>
                  <div className="tracking-highlight">{bookedParcel.trackingId}</div>
                </div>
                <div>
                  <span className="parcel-label">Final Charge</span>
                  <div className="charge-highlight">₹{bookedParcel.charge}</div>
                </div>
              </div>
              <Link to="/my-parcels" className="success-link">
                Track in My Parcels &rarr;
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-group">
              <label htmlFor="originHub">Origin Hub</label>
              <select
                id="originHub"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={hubsLoading}
                required
              >
                <option value="">
                  {hubsLoading ? 'Loading courier hubs...' : 'Select an origin hub'}
                </option>
                {hubs.map((hub) => (
                  <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                    {hub.name} — {hub.city} ({hub.pincode})
                    {!hub.isOperational ? ' [Non-operational]' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="destinationCity">Destination City</label>
                <input
                  id="destinationCity"
                  type="text"
                  placeholder="e.g. Pune"
                  value={destinationCity}
                  onChange={(e) => setDestinationCity(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="weightKg">Package Weight (kg)</label>
                <input
                  id="weightKg"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="30"
                  placeholder="0.1 - 30"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Service Type</label>
              <div className="service-options">
                <button
                  type="button"
                  className={`service-option-card ${serviceType === 'standard' ? 'selected' : ''}`}
                  onClick={() => setServiceType('standard')}
                >
                  <div className="service-option-head">
                    <strong>Standard</strong>
                    <span className="service-multiplier">1.0x</span>
                  </div>
                  <span className="service-desc">Economical hub-to-city ground courier</span>
                </button>

                <button
                  type="button"
                  className={`service-option-card ${serviceType === 'express' ? 'selected' : ''}`}
                  onClick={() => setServiceType('express')}
                >
                  <div className="service-option-head">
                    <strong>Express</strong>
                    <span className="express-tag">1.5x</span>
                  </div>
                  <span className="service-desc">Priority dispatch &amp; accelerated handling</span>
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary btn-full" disabled={submitting || hubsLoading}>
              {submitting ? 'Confirming Booking...' : 'Confirm & Book Parcel'}
            </button>
          </form>
        </div>

        <aside className="card summary-card">
          <h2 className="card-section-title">Booking Summary</h2>
          <p className="summary-note">Live fare estimate calculated from weight and service tier.</p>

          <div className="summary-meta">
            <div className="detail-row">
              <span className="detail-key">Origin Hub</span>
              <span className="detail-val">{selectedHub ? selectedHub.city : '—'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Destination</span>
              <span className="detail-val">{destinationCity.trim() || '—'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Weight</span>
              <span className="detail-val">{isWeightValid ? `${numericWeight} kg` : '—'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Service</span>
              <span className="detail-val service-name">{serviceType}</span>
            </div>
          </div>

          <div className="summary-breakdown">
            <div className="detail-row">
              <span className="detail-key">Base Charge</span>
              <span className="detail-val">₹{baseCharge}</span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Weight Charge (₹20/kg)</span>
              <span className="detail-val">{isWeightValid ? `₹${weightCharge}` : '—'}</span>
            </div>
            {serviceType === 'express' && (
              <div className="detail-row">
                <span className="detail-key">Express Multiplier</span>
                <span className="detail-val">1.5x</span>
              </div>
            )}
          </div>

          <div className="estimated-box">
            <span>Estimated Total</span>
            <strong>{estimatedCharge !== null ? `₹${estimatedCharge}` : 'Enter valid weight'}</strong>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default BookParcelPage;
