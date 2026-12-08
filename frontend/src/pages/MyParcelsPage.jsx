import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

function MyParcelsPage() {
  const { customer, token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    async function fetchMyParcels() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_BASE_URL}/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error('Fetch failed');
        }

        setParcels(result.data || []);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    fetchMyParcels();
  }, [token, logout, navigate]);

  async function handleCancel(trackingId) {
    setCancelError('');

    try {
      const response = await fetch(`${API_BASE_URL}/parcels/${trackingId}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to cancel parcel');
      }

      setParcels((prevParcels) =>
        prevParcels.map((parcel) =>
          parcel.trackingId === trackingId ? result.data : parcel
        )
      );
    } catch (err) {
      setCancelError(err.message || 'Unable to cancel parcel. Please try again.');
    }
  }

  const totalCount = parcels.length;
  const activeCount = parcels.filter((p) =>
    ['booked', 'in-transit', 'out-for-delivery'].includes(p.status)
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;
  const cancelledCount = parcels.filter((p) => p.status === 'cancelled').length;

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="page-container">
      <div className="breadcrumb">Dashboard / My Parcels</div>

      <div className="welcome-banner">
        <div className="welcome-copy">
          <h1>Welcome back, {customer?.name || 'Customer'}</h1>
          <p>
            Track your booked courier shipments, filter by delivery stage, or schedule a new dispatch
            from an operational hub.
          </p>
          <div className="welcome-actions">
            <Link to="/book" className="btn-primary-link">
              + Book New Parcel
            </Link>
          </div>
        </div>

        <div className="welcome-illustration" aria-hidden="true">
          <svg viewBox="0 0 180 110" fill="none" className="welcome-svg">
            <rect x="16" y="20" width="76" height="68" rx="10" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1.5" />
            <path d="M16 40h76" stroke="#DBEAFE" strokeWidth="1.5" />
            <rect x="30" y="52" width="44" height="8" rx="4" fill="#2563EB" opacity="0.2" />
            <rect x="30" y="66" width="28" height="8" rx="4" fill="#14B8A6" opacity="0.35" />
            <circle cx="132" cy="54" r="30" fill="#DBEAFE" />
            <path d="M132 37l16 9v16l-16 9-16-9V46l16-9Z" fill="#2563EB" />
            <path d="m116 46 16 9 16-9M132 55v16" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-top">
            <span className="stat-label">Total Parcels</span>
            <span className="stat-icon stat-icon-blue" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                <path d="m3.3 7 8.7 5 8.7-5" />
                <path d="M12 22V12" />
              </svg>
            </span>
          </div>
          <strong className="stat-value">{totalCount}</strong>
          <span className="stat-sub">All recorded bookings</span>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span className="stat-label">Active Shipments</span>
            <span className="stat-icon stat-icon-teal" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" rx="2" />
                <path d="M16 8h4l3 3v5h-7V8Z" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
            </span>
          </div>
          <strong className="stat-value">{activeCount}</strong>
          <span className="stat-sub">Booked &amp; in-progress</span>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span className="stat-label">Delivered</span>
            <span className="stat-icon stat-icon-green" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </span>
          </div>
          <strong className="stat-value stat-green">{deliveredCount}</strong>
          <span className="stat-sub">Completed deliveries</span>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span className="stat-label">Cancelled</span>
            <span className="stat-icon stat-icon-slate" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </span>
          </div>
          <strong className="stat-value stat-muted">{cancelledCount}</strong>
          <span className="stat-sub">Cancelled before dispatch</span>
        </div>
      </div>

      <div className="shipments-panel">
        <div className="list-toolbar">
          <div className="list-toolbar-title">
            <h2>Your Shipments</h2>
            <span className="count-badge">{filteredParcels.length}</span>
          </div>

          <div className="filter-group">
            <label htmlFor="statusFilter">Filter Status</label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="booked">booked</option>
              <option value="in-transit">in-transit</option>
              <option value="out-for-delivery">out-for-delivery</option>
              <option value="delivered">delivered</option>
              <option value="cancelled">cancelled</option>
            </select>
          </div>
        </div>

        {cancelError && <div className="alert alert-error">{cancelError}</div>}

        {loading ? (
          <div className="state-box">
            <p>Loading your parcels...</p>
          </div>
        ) : error ? (
          <div className="alert alert-error">{error}</div>
        ) : parcels.length === 0 ? (
          <div className="state-box empty-state">
            <div className="empty-icon" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                <path d="m3.3 7 8.7 5 8.7-5" />
                <path d="M12 22V12" />
              </svg>
            </div>
            <h3>No parcels booked yet</h3>
            <p>
              Use the <strong>Book New Parcel</strong> button above to schedule your first courier
              shipment.
            </p>
          </div>
        ) : filteredParcels.length === 0 ? (
          <div className="state-box">
            <h3>No matching parcels</h3>
            <p>No parcels currently have the &ldquo;{statusFilter}&rdquo; status.</p>
          </div>
        ) : (
          <div className="parcel-grid">
            {filteredParcels.map((parcel) => (
              <ParcelCard
                key={parcel.trackingId}
                trackingId={parcel.trackingId}
                destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg}
                serviceType={parcel.serviceType}
                status={parcel.status}
                charge={parcel.charge}
                onCancel={handleCancel}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default MyParcelsPage;
