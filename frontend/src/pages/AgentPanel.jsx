function AgentPanel() {
  return (
    <section className="page-container">
      <div className="breadcrumb">Dashboard / Agent Panel</div>

      <div className="dashboard-header">
        <div>
          <div className="agent-title-row">
            <h1>Agent Operations Panel</h1>
            <span className="agent-role-badge">AGENT</span>
          </div>
          <p className="page-subtitle">
            Manage courier hub availability and advance parcel delivery milestones
          </p>
        </div>
      </div>

      <div className="card agent-placeholder-card">
        <div className="agent-placeholder-header">
          <div className="parcel-icon-box" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>
          <div>
            <h2>Parcel Status Updates</h2>
            <p className="placeholder-text">
              Status transition controls for courier agents will appear here in the next operations
              release.
            </p>
          </div>
        </div>

        <div className="workflow-preview">
          <span className="workflow-step">booked</span>
          <span className="workflow-arrow">&rarr;</span>
          <span className="workflow-step">in-transit</span>
          <span className="workflow-arrow">&rarr;</span>
          <span className="workflow-step">out-for-delivery</span>
          <span className="workflow-arrow">&rarr;</span>
          <span className="workflow-step">delivered</span>
        </div>
      </div>
    </section>
  );
}

export default AgentPanel;
