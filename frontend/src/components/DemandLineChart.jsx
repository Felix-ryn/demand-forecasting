import { useState, useEffect } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  Area,
  AreaChart,
} from 'recharts'
import { getTrend } from '../services/api'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="tooltip-label">{label}</p>
      <p className="tooltip-val">
        Demand: <strong>{payload[0].value}</strong>
      </p>
    </div>
  )
}

const DemandLineChart = ({ selectedStore, selectedProduct }) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [avg, setAvg] = useState(0)

  useEffect(() => {
    setLoading(true)
    getTrend(selectedStore, selectedProduct)
      .then((res) => {
        setData(res.data)
        if (res.data.length) {
          const mean = res.data.reduce((s, d) => s + d['Predicted Demand'], 0) / res.data.length
          setAvg(Math.round(mean * 100) / 100)
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [selectedStore, selectedProduct])

  const title = selectedProduct
    ? `${selectedStore || 'All Stores'} — ${selectedProduct}`
    : selectedStore
    ? `${selectedStore} — All Products`
    : 'All Stores & Products — Daily Average'

  return (
    <div className="chart-card">
      <div className="chart-header">
        <h3>Demand Trend &nbsp;·&nbsp; {title}</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          {loading && <span className="badge-loading">LOADING</span>}
          {!loading && avg > 0 && (
            <span className="badge-avg">AVG {avg}</span>
          )}
        </div>
      </div>

      {loading ? (
        <div className="chart-placeholder">
          <div className="spinner" />
        </div>
      ) : data.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="demandGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#4F46E5" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
            <XAxis
              dataKey="Date"
              tickFormatter={(d) => d.slice(5)}
              tick={{ fontSize: 10, fill: '#94A3B8' }}
              axisLine={{ stroke: '#E2E8F0' }}
              tickLine={false}
              interval={4}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#94A3B8' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={avg}
              stroke="#F59E0B"
              strokeDasharray="6 4"
              label={{ value: `AVG`, fill: '#B45309', fontSize: 10 }}
            />
            <Area
              type="monotone"
              dataKey="Predicted Demand"
              stroke="#4F46E5"
              strokeWidth={2.5}
              fill="url(#demandGrad)"
              dot={false}
              activeDot={{ r: 5, fill: '#4F46E5', stroke: 'rgba(79,70,229,0.25)', strokeWidth: 6 }}
              name="Predicted Demand"
            />
          </AreaChart>
        </ResponsiveContainer>
      ) : (
        <div className="chart-empty">NO DATA FOR SELECTED FILTER</div>
      )}
    </div>
  )
}

export default DemandLineChart
