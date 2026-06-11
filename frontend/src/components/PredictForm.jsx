import { useState } from 'react'
import { predict } from '../services/api'

const STORES = ['S001', 'S002', 'S003', 'S004', 'S005']
const CATEGORIES = ['Electronics', 'Clothing', 'Grocery', 'Sports', 'Home & Kitchen']
const REGIONS = ['North', 'South', 'East', 'West']
const WEATHERS = ['Sunny', 'Cloudy', 'Rainy', 'Snowy']
const SEASONS = ['Winter', 'Spring', 'Summer', 'Fall']
const DAYS = ['Senin (0)', 'Selasa (1)', 'Rabu (2)', 'Kamis (3)', 'Jumat (4)', 'Sabtu (5)', 'Minggu (6)']

const defaultForm = {
  store_id: 'S001',
  product_id: 'P0001',
  category: 'Electronics',
  region: 'North',
  inventory_level: 150,
  price: 75.0,
  discount: 10,
  competitor_pricing: 80.0,
  promotion: 0,
  weather_condition: 'Sunny',
  seasonality: 'Summer',
  epidemic: 0,
  day_of_week: 1,
  month: 6,
  demand_lag_1: 100,
  demand_lag_7: 100,
}

const PredictForm = ({ onClose }) => {
  const [form, setForm] = useState(defaultForm)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const set = (key, val) => setForm((prev) => ({ ...prev, [key]: val }))

  const handleChange = (e) => {
    const { name, value, type } = e.target
    set(name, type === 'number' ? parseFloat(value) || 0 : value)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await predict(form)
      setResult(res.data.predicted_demand)
    } catch (err) {
      setError(err.response?.data?.error || 'Prediksi gagal. Pastikan model tersedia.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head">
          <h2>Prediksi Demand Baru</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <Field label="Store ID">
                <select name="store_id" value={form.store_id} onChange={handleChange}>
                  {STORES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Product ID">
                <input name="product_id" value={form.product_id} onChange={handleChange} />
              </Field>
              <Field label="Kategori">
                <select name="category" value={form.category} onChange={handleChange}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Region">
                <select name="region" value={form.region} onChange={handleChange}>
                  {REGIONS.map((r) => <option key={r}>{r}</option>)}
                </select>
              </Field>
              <Field label="Inventory Level">
                <input type="number" name="inventory_level" value={form.inventory_level} onChange={handleChange} />
              </Field>
              <Field label="Harga (Price)">
                <input type="number" step="0.01" name="price" value={form.price} onChange={handleChange} />
              </Field>
              <Field label="Diskon (%)">
                <input type="number" name="discount" value={form.discount} onChange={handleChange} />
              </Field>
              <Field label="Harga Kompetitor">
                <input type="number" step="0.01" name="competitor_pricing" value={form.competitor_pricing} onChange={handleChange} />
              </Field>
              <Field label="Cuaca">
                <select name="weather_condition" value={form.weather_condition} onChange={handleChange}>
                  {WEATHERS.map((w) => <option key={w}>{w}</option>)}
                </select>
              </Field>
              <Field label="Musim (Seasonality)">
                <select name="seasonality" value={form.seasonality} onChange={handleChange}>
                  {SEASONS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Promosi">
                <select name="promotion" value={form.promotion} onChange={handleChange}>
                  <option value={0}>Tidak (0)</option>
                  <option value={1}>Ya (1)</option>
                </select>
              </Field>
              <Field label="Epidemi">
                <select name="epidemic" value={form.epidemic} onChange={handleChange}>
                  <option value={0}>Tidak (0)</option>
                  <option value={1}>Ya (1)</option>
                </select>
              </Field>
              <Field label="Hari (Day of Week)">
                <select name="day_of_week" value={form.day_of_week} onChange={handleChange}>
                  {DAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
                </select>
              </Field>
              <Field label="Bulan (1–12)">
                <input type="number" name="month" min="1" max="12" value={form.month} onChange={handleChange} />
              </Field>
              <Field label="Demand Lag 1 (kemarin)">
                <input type="number" step="0.01" name="demand_lag_1" value={form.demand_lag_1} onChange={handleChange} />
              </Field>
              <Field label="Demand Lag 7 (7 hari lalu)">
                <input type="number" step="0.01" name="demand_lag_7" value={form.demand_lag_7} onChange={handleChange} />
              </Field>
            </div>

            {result !== null && (
              <div className="predict-result">
                <span>Hasil Prediksi Demand:</span>
                <strong>{result}</strong>
              </div>
            )}

            {error && <div className="predict-error">{error}</div>}

            <div className="form-actions">
              <button type="button" className="btn-sec" onClick={onClose}>Batal</button>
              <button type="submit" className="btn-pri" disabled={loading}>
                {loading ? 'Memproses...' : 'Prediksi'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

const Field = ({ label, children }) => (
  <div className="form-field">
    <label>{label}</label>
    {children}
  </div>
)

export default PredictForm
