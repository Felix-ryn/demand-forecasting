import { useState, useEffect } from 'react'
import { getSummary, getStores, getProducts } from './services/api'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import SummaryCards from './components/SummaryCards'
import FilterPanel from './components/FilterPanel'
import DemandLineChart from './components/DemandLineChart'
import StoreSummaryChart from './components/StoreSummaryChart'
import ForecastTable from './components/ForecastTable'
import PredictForm from './components/PredictForm'

function App() {
  const [selectedStore, setSelectedStore] = useState('')
  const [selectedProduct, setSelectedProduct] = useState('')
  const [stores, setStores] = useState([])
  const [products, setProducts] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showPredict, setShowPredict] = useState(false)
  const [activeNav, setActiveNav] = useState('dashboard')

  useEffect(() => {
    Promise.all([getSummary(), getStores(), getProducts()])
      .then(([sumRes, storeRes, prodRes]) => {
        setSummary(sumRes.data)
        setStores(storeRes.data)
        setProducts(prodRes.data)
        setError(null)
      })
      .catch(() =>
        setError('Gagal terhubung ke server. Pastikan backend Python sudah berjalan di port 5000.')
      )
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    getProducts(selectedStore)
      .then((res) => {
        setProducts(res.data)
        setSelectedProduct('')
      })
      .catch(console.error)
  }, [selectedStore])

  if (error) {
    return (
      <div className="lms-layout">
        <Sidebar activeNav={activeNav} onNavChange={setActiveNav} onPredictClick={() => setShowPredict(true)} />
        <div className="lms-main">
          <div className="err-page">
            <div className="err-card">
              <div className="err-icon">!</div>
              <h2>Koneksi Gagal</h2>
              <p>{error}</p>
              <div className="err-code">
                <p>Jalankan backend server:</p>
                <code>cd backend</code>
                <code>venv\Scripts\activate</code>
                <code>python app.py</code>
              </div>
              <button className="btn-retry" onClick={() => window.location.reload()}>
                ↺ Coba Lagi
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="lms-layout">
      <Sidebar activeNav={activeNav} onNavChange={setActiveNav} onPredictClick={() => setShowPredict(true)} />

      <div className="lms-main">
        <Header onPredictClick={() => setShowPredict(true)} activeNav={activeNav} />

        {loading ? (
          <div className="page-loader">
            <div className="lms-spinner" />
            <span>Memuat data forecast...</span>
          </div>
        ) : (
          <main className="main-content">
            <div className="section-header">
              <div className="section-header-left">
                <h2 className="section-title">Overview Forecast</h2>
                <p className="section-subtitle">Ringkasan data prediksi demand 30 hari ke depan</p>
              </div>
            </div>

            <SummaryCards summary={summary} />

            <div className="module-block">
              <div className="module-block-header">
                <h3>Filter & Pencarian</h3>
              </div>
              <FilterPanel
                stores={stores}
                products={products}
                selectedStore={selectedStore}
                selectedProduct={selectedProduct}
                onStoreChange={setSelectedStore}
                onProductChange={setSelectedProduct}
              />
            </div>

            <div className="module-block">
              <div className="module-block-header">
                <h3>Visualisasi Data</h3>
              </div>
              <div className="charts-grid">
                <DemandLineChart selectedStore={selectedStore} selectedProduct={selectedProduct} />
                <StoreSummaryChart selectedStore={selectedStore} />
              </div>
            </div>

            <div className="module-block">
              <div className="module-block-header">
                <h3>Detail Forecast</h3>
              </div>
              <ForecastTable selectedStore={selectedStore} selectedProduct={selectedProduct} />
            </div>
          </main>
        )}
      </div>

      {showPredict && <PredictForm onClose={() => setShowPredict(false)} />}
    </div>
  )
}

export default App
