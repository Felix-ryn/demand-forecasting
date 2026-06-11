const NAV_ITEMS = [
  { label: 'Dashboard', id: 'dashboard' },
  { label: 'Prediksi', id: 'prediksi' },
]

const Sidebar = ({ activeNav, onNavChange, onPredictClick }) => {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <span className="sidebar-logo-text">DA</span>
        </div>
        <div className="sidebar-brand-text">
          <h2>DemandAI</h2>
          <p>PENS Semester 4</p>
        </div>
      </div>

      <div className="sidebar-section-label">MENU UTAMA</div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`sidebar-nav-item ${activeNav === item.id ? 'active' : ''}`}
            onClick={() => {
              onNavChange(item.id)
              if (item.id === 'prediksi') onPredictClick()
            }}
          >
            <span className="nav-label">{item.label}</span>
            {activeNav === item.id && <span className="nav-indicator" />}
          </button>
        ))}
      </nav>

      <div className="sidebar-section-label">MODEL INFO</div>
      <div className="sidebar-model-card">
        <div className="model-card-row">
          <span className="model-dot" />
          <span className="model-name">Random Forest</span>
        </div>
        <div className="model-card-row">
          <span className="model-dot green" />
          <span className="model-name">PyCaret Pipeline</span>
        </div>
        <div className="model-status">
          <span className="status-dot" />
          Model Aktif
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="user-avatar">A</div>
          <div className="user-info">
            <p className="user-name">Mahasiswa PENS</p>
            <p className="user-role">Analisa Bisnis</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
