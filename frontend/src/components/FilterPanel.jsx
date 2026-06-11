import { SlidersHorizontal } from 'lucide-react'

const FilterPanel = ({
  stores,
  products,
  selectedStore,
  selectedProduct,
  onStoreChange,
  onProductChange,
}) => {
  const handleReset = () => {
    onStoreChange('')
    onProductChange('')
  }

  return (
    <div className="filter-panel">
      <div className="filter-label">
        <SlidersHorizontal size={14} />
        Filter Data
      </div>
      <div className="filter-controls">
        <div className="filter-group">
          <label>Toko</label>
          <select value={selectedStore} onChange={(e) => onStoreChange(e.target.value)}>
            <option value="">Semua Toko</option>
            {stores.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>Produk</label>
          <select value={selectedProduct} onChange={(e) => onProductChange(e.target.value)}>
            <option value="">Semua Produk</option>
            {products.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        {(selectedStore || selectedProduct) && (
          <button className="clear-btn" onClick={handleReset}>
            ✕ Reset
          </button>
        )}
      </div>
      {(selectedStore || selectedProduct) && (
        <div className="filter-active-tags">
          {selectedStore && <span className="filter-tag tag-store">{selectedStore}</span>}
          {selectedProduct && <span className="filter-tag tag-product">{selectedProduct}</span>}
        </div>
      )}
    </div>
  )
}

export default FilterPanel
