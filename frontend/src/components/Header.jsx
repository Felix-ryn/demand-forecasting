import { useState, useEffect } from 'react'

const BREADCRUMBS = {
  dashboard: ['Beranda', 'Dashboard'],
  analisis: ['Beranda', 'Analisis'],
  prediksi: ['Beranda', 'Prediksi'],
  laporan: ['Beranda', 'Laporan'],
}

const Header = ({ onPredictClick, activeNav }) => {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const pad = (n) => String(n).padStart(2, '0')
  const clock = `${pad(time.getHours())}:${pad(time.getMinutes())}:${pad(time.getSeconds())}`
  const crumbs = BREADCRUMBS[activeNav] || ['Beranda', 'Dashboard']

  return (
    <header className="topbar">
      <div className="topbar-left">
        <nav className="breadcrumb">
          {crumbs.map((c, i) => (
            <span key={i} className="breadcrumb-item">
              {i > 0 && <span className="breadcrumb-sep">›</span>}
              <span className={i === crumbs.length - 1 ? 'breadcrumb-active' : 'breadcrumb-link'}>{c}</span>
            </span>
          ))}
        </nav>
        <h1 className="topbar-title">Demand Forecasting Dashboard</h1>
      </div>

      <div className="topbar-right">
        <div className="topbar-clock">
          <span className="clock-dot" />
          <span className="clock-time">{clock}</span>
        </div>
        <div className="topbar-badge">RF Model</div>
        <button className="topbar-predict-btn" onClick={onPredictClick}>
          Prediksi Baru
        </button>
      </div>
    </header>
  )
}

export default Header
