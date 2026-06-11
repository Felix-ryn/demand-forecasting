import { useState, useEffect } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import { getStoreSummary, getProductSummary } from '../services/api'

const NEON = ['#3B82F6', '#7C3AED', '#10B981', '#F59E0B', '#EF4444']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="tooltip-label">{label}</p>
      <p className="tooltip-val">
        Avg: <strong>{payload[0].value}</strong>
      </p>
    </div>
  )
}

const StoreSummaryChart = ({ selectedStore }) => {
  const [storeData, setStoreData] = useState([])
  const [productData, setProductData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([getStoreSummary(), getProductSummary(selectedStore)])
      .then(([storeRes, prodRes]) => {
        setStoreData(storeRes.data)
        setProductData(prodRes.data.slice(0, 10))
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [selectedStore])

  return (
    <div className="charts-column">
      {/* Avg Demand per Toko */}
      <div className="chart-card">
        <div className="chart-header">
          <h3>Avg Demand per Store</h3>
          {loading && <span className="badge-loading">LOADING</span>}
        </div>
        {!loading && (
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={storeData} margin={{ top: 5, right: 12, left: -10, bottom: 0 }}>
              <defs>
                {NEON.map((color, i) => (
                  <linearGradient key={i} id={`barGrad${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor={color} stopOpacity={0.9} />
                    <stop offset="100%" stopColor={color} stopOpacity={0.3} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis
                dataKey="store_id"
                tick={{ fontSize: 10, fill: '#94A3B8' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#94A3B8' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(79,70,229,0.04)' }} />
              <Bar dataKey="avg_demand" name="Avg Demand" radius={[6, 6, 0, 0]}>
                {storeData.map((_, i) => (
                  <Cell key={i} fill={`url(#barGrad${i % NEON.length})`} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Top 10 Produk */}
      <div className="chart-card">
        <div className="chart-header">
          <h3>Top Products{selectedStore ? ` · ${selectedStore}` : ''}</h3>
        </div>
        {!loading && (
          <ResponsiveContainer width="100%" height={190}>
            <BarChart
              data={productData}
              layout="vertical"
              margin={{ top: 5, right: 16, left: 44, bottom: 0 }}
            >
              <defs>
                <linearGradient id="prodGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%"   stopColor="#4F46E5" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#7C3AED" stopOpacity={0.7} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 10, fill: '#94A3B8' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                dataKey="product_id"
                type="category"
                tick={{ fontSize: 10, fill: '#94A3B8' }}
                axisLine={false}
                tickLine={false}
                width={44}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(79,70,229,0.04)' }} />
              <Bar dataKey="avg_demand" name="Avg Demand" fill="url(#prodGrad)" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}

export default StoreSummaryChart
