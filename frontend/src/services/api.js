import axios from 'axios'

const API = '/api'

export const getSummary = () => axios.get(`${API}/summary`)
export const getStores = () => axios.get(`${API}/stores`)
export const getProducts = (storeId) =>
  axios.get(`${API}/products`, { params: storeId ? { store_id: storeId } : {} })

export const getForecast = (storeId, productId) =>
  axios.get(`${API}/forecast`, {
    params: {
      ...(storeId && { store_id: storeId }),
      ...(productId && { product_id: productId }),
    },
  })

export const getTrend = (storeId, productId) =>
  axios.get(`${API}/trend`, {
    params: {
      ...(storeId && { store_id: storeId }),
      ...(productId && { product_id: productId }),
    },
  })

export const getStoreSummary = () => axios.get(`${API}/store-summary`)

export const getProductSummary = (storeId) =>
  axios.get(`${API}/product-summary`, {
    params: storeId ? { store_id: storeId } : {},
  })

export const predict = (data) => axios.post(`${API}/predict`, data)
