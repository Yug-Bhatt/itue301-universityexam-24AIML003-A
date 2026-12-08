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
  const estimatedCharge = isWeightValid
    ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
    : null;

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
      <div className="page-header">
        <div>
          <h1>Book a Parcel</h1>
          <p className="page-subtitle">Schedule a shipment from an active SwiftParcel hub</p>
        </div>
        <Link to="/my-parcels" className="btn-secondary">
          View My Parcels
        </Link>
      </div>

      <div className="book-layout">
        <div className="card">
          {error && <div className="alert alert-error">{error}</div>}

          {bookedParcel && (
            <div className="alert alert-success">
              <strong>Parcel Booked Successfully!</strong>
              <div className="booking-receipt">
                <span>
                  Tracking ID: <strong>{bookedParcel.trackingId}</strong>
                </span>
                <span>
                  Final Charge: <strong>₹{bookedParcel.charge}</strong>
                </span>
              </div>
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

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="weightKg">Weight (kg)</label>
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

              <div className="form-group">
                <label htmlFor="serviceType">Service Type</label>
                <select
                  id="serviceType"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                >
                  <option value="standard">Standard</option>
                  <option value="express">Express (1.5x)</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={submitting || hubsLoading}>
              {submitting ? 'Booking Parcel...' : 'Confirm Booking'}
            </button>
          </form>
        </div>

        <aside className="card summary-card">
          <h2>Fare Summary</h2>
          <p className="summary-note">Calculated transparently from parcel weight and service tier.</p>
          <div className="summary-breakdown">
            <div className="detail-row">
              <span className="detail-key">Base Charge</span>
              <span className="detail-val">₹50</span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Weight Rate</span>
              <span className="detail-val">₹20 / kg</span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Service Multiplier</span>
              <span className="detail-val">{serviceType === 'express' ? '1.5x (Express)' : '1.0x (Standard)'}</span>
            </div>
          </div>
          <div className="estimated-box">
            <span>Estimated Charge</span>
            <strong>{estimatedCharge !== null ? `₹${estimatedCharge}` : 'Enter valid weight'}</strong>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default BookParcelPage;
