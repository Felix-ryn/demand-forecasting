import { useState, useEffect } from 'react'
import { getForecast } from '../services/api'

const PAGE_SIZE = 15

const demandClass = (v) => {
  if (v >= 150) return 'demand-high'
  if (v >= 100) return 'demand-mid'
  return 'demand-low'
}

const SortIcon = ({ field, sortField, sortDir }) => {
  if (sortField !== field) return <span className="sort-icon muted">↕</span>
  return <span className="sort-icon active">{sortDir === 'asc' ? '↑' : '↓'}</span>
}

const ForecastTable = ({ selectedStore, selectedProduct }) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [sortField, setSortField] = useState('Date')
  const [sortDir, setSortDir] = useState('asc')

  useEffect(() => {
    setLoading(true)
    setPage(1)
    getForecast(selectedStore, selectedProduct)
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [selectedStore, selectedProduct])

  const handleSort = (field) => {
    setSortDir((d) => (sortField === field ? (d === 'asc' ? 'desc' : 'asc') : 'asc'))
    setSortField(field)
  }

  const sorted = [...data].sort((a, b) => {
    const av = a[sortField]
    const bv = b[sortField]
    if (sortField === 'Predicted Demand') return sortDir === 'asc' ? av - bv : bv - av
    return sortDir === 'asc'
      ? String(av).localeCompare(String(bv))
      : String(bv).localeCompare(String(av))
  })

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const rows = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className="table-card">
      <div className="table-header">
        <h3>Data Forecast Detail</h3>
        <span className="count-badge">{data.length} record</span>
      </div>

      {loading ? (
        <div className="table-loader">
          <div className="spinner" />
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="ft">
              <thead>
                <tr>
                  {['Date', 'Store ID', 'Product ID', 'Predicted Demand'].map((col) => (
                    <th key={col} onClick={() => handleSort(col)}>
                      {col === 'Store ID' ? 'Toko' : col === 'Product ID' ? 'Produk' : col === 'Date' ? 'Tanggal' : 'Predicted Demand'}
                      &nbsp;
                      <SortIcon field={col} sortField={sortField} sortDir={sortDir} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i}>
                    <td>{row['Date']}</td>
                    <td>
                      <span className="badge-store">{row['Store ID']}</span>
                    </td>
                    <td>
                      <span className="badge-product">{row['Product ID']}</span>
                    </td>
                    <td>
                      <span className={`demand-pill ${demandClass(row['Predicted Demand'])}`}>
                        {row['Predicted Demand']}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button className="pg-btn" onClick={() => setPage(1)} disabled={page === 1}>«</button>
            <button className="pg-btn" onClick={() => setPage((p) => p - 1)} disabled={page === 1}>‹</button>
            <span className="pg-info">Halaman {page} dari {totalPages}</span>
            <button className="pg-btn" onClick={() => setPage((p) => p + 1)} disabled={page === totalPages}>›</button>
            <button className="pg-btn" onClick={() => setPage(totalPages)} disabled={page === totalPages}>»</button>
          </div>
        </>
      )}
    </div>
  )
}

export default ForecastTable
