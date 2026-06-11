import { Store, Package, TrendingUp, CalendarDays } from 'lucide-react'

const ICONS = {
  blue:   <Store size={20} />,
  purple: <Package size={20} />,
  green:  <TrendingUp size={20} />,
  orange: <CalendarDays size={20} />,
}

const SummaryCards = ({ summary }) => {
  if (!summary) return null

  const cards = [
    {
      title: 'Total Toko',
      value: summary.total_stores,
      color: 'blue',
      subtitle: 'Toko aktif',
    },
    {
      title: 'Total Produk',
      value: summary.total_products,
      color: 'purple',
      subtitle: 'Produk diprediksi',
    },
    {
      title: 'Rata-rata Demand',
      value: summary.avg_demand.toFixed(1),
      color: 'green',
      subtitle: `Min: ${summary.min_demand} | Max: ${summary.max_demand}`,
    },
    {
      title: 'Periode Forecast',
      value: '30 Hari',
      color: 'orange',
      subtitle: `${summary.date_start} s/d ${summary.date_end}`,
    },
  ]

  return (
    <div className="summary-cards">
      {cards.map((card, i) => (
        <div key={i} className={`card card-${card.color}`}>
          <div className="card-icon">{ICONS[card.color]}</div>
          <div className="card-body">
            <p className="card-title">{card.title}</p>
            <h3 className="card-value">{card.value}</h3>
            <p className="card-subtitle">{card.subtitle}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export default SummaryCards
