function AgentPanel() {
  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>Agent Operations Panel</h1>
          <p className="page-subtitle">Manage courier hub availability and shipment status transitions</p>
        </div>
      </div>

      <div className="card">
        <h2>Parcel Status Updates</h2>
        <p className="placeholder-text">
          Agent parcel status update tools (booked &rarr; in-transit &rarr; out-for-delivery &rarr;
          delivered) and hub operational controls will be enabled here in the upcoming operations
          module.
        </p>
      </div>
    </section>
  );
}

export default AgentPanel;
