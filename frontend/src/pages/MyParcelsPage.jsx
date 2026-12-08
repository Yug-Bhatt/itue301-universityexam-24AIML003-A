import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

function MyParcelsPage() {
  const { token, logout } = useAuth();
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

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>My Parcels</h1>
          <p className="page-subtitle">Track, filter, and manage your booked shipments</p>
        </div>

        <div className="toolbar">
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

          <Link to="/book" className="btn-primary-link">
            + Book Parcel
          </Link>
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
        <div className="state-box">
          <h3>No parcels booked yet</h3>
          <p>Book your first courier shipment to see live tracking details here.</p>
          <Link to="/book" className="btn-primary-link">
            Book Your First Parcel
          </Link>
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="state-box">
          <h3>No parcels found</h3>
          <p>No parcels match the &ldquo;{statusFilter}&rdquo; status filter.</p>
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
    </section>
  );
}

export default MyParcelsPage;
