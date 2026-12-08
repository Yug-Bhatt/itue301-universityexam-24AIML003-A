const STATUS_COLORS = {
  booked: { bg: '#dbeafe', text: '#1d4ed8', border: '#93c5fd', label: 'Booked' },
  'in-transit': { bg: '#ffedd5', text: '#c2410c', border: '#fdba74', label: 'In Transit' },
  'out-for-delivery': { bg: '#ede9fe', text: '#6d28d9', border: '#c4b5fd', label: 'Out for Delivery' },
  delivered: { bg: '#dcfce7', text: '#15803d', border: '#86efac', label: 'Delivered' },
  cancelled: { bg: '#f1f5f9', text: '#475569', border: '#cbd5e1', label: 'Cancelled' },
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusStyle = STATUS_COLORS[status] || STATUS_COLORS.cancelled;

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="parcel-label">Tracking ID</span>
          <h3 className="parcel-tracking">{trackingId}</h3>
        </div>
        <span
          className="status-pill"
          style={{
            backgroundColor: statusStyle.bg,
            color: statusStyle.text,
            borderColor: statusStyle.border,
          }}
        >
          {statusStyle.label}
        </span>
      </div>

      <div className="parcel-details">
        <div className="detail-row">
          <span className="detail-key">Destination</span>
          <span className="detail-val">{destinationCity}</span>
        </div>
        <div className="detail-row">
          <span className="detail-key">Weight</span>
          <span className="detail-val">{weightKg} kg</span>
        </div>
        <div className="detail-row">
          <span className="detail-key">Service</span>
          <span className="detail-val service-cell">
            <span className="service-name">{serviceType}</span>
            {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          </span>
        </div>
        <div className="detail-row">
          <span className="detail-key">Charge</span>
          <span className="detail-val charge-val">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel(trackingId)}
          >
            Cancel Parcel
          </button>
        </div>
      )}
    </article>
  );
}

export default ParcelCard;
