const STATUS_COLORS = {
  booked: { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE', label: 'Booked' },
  'in-transit': { bg: '#FFF7ED', text: '#C2410C', border: '#FED7AA', label: 'In Transit' },
  'out-for-delivery': { bg: '#F5F3FF', text: '#6D28D9', border: '#DDD6FE', label: 'Out for Delivery' },
  delivered: { bg: '#F0FDF4', text: '#15803D', border: '#BBF7D0', label: 'Delivered' },
  cancelled: { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1', label: 'Cancelled' },
};

const PROGRESS_STEPS = [
  { key: 'booked', label: 'Booked' },
  { key: 'in-transit', label: 'In Transit' },
  { key: 'out-for-delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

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
  const activeStepIndex = PROGRESS_STEPS.findIndex((step) => step.key === status);

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div className="parcel-title-group">
          <div className="parcel-icon-box" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
              <path d="m3.3 7 8.7 5 8.7-5" />
              <path d="M12 22V12" />
            </svg>
          </div>
          <div>
            <span className="parcel-label">Tracking ID</span>
            <h3 className="parcel-tracking">{trackingId}</h3>
          </div>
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

      {status === 'cancelled' ? (
        <div className="progress-cancelled">Shipment cancelled before dispatch</div>
      ) : (
        <div className="progress-track" aria-label="Shipment status progress">
          {PROGRESS_STEPS.map((step, index) => {
            const isCompleted = activeStepIndex >= index;
            const isCurrent = activeStepIndex === index;
            return (
              <div
                key={step.key}
                className={`progress-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}
              >
                <span className="progress-dot" />
                <span className="progress-label">{step.label}</span>
              </div>
            );
          })}
        </div>
      )}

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
        <div className="detail-row charge-row">
          <span className="detail-key">Total Charge</span>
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
