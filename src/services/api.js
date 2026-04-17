import axios from 'axios'

// En PROD: VITE_API_URL = https://tu-backend.railway.app/api
// En DEV:  proxy de Vite redirige /api → localhost:8080
const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const auth = localStorage.getItem('auth')
  if (auth) {
    const { token } = JSON.parse(auth)
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

export const aiApi = {
  generate: (prompt) => api.post('/ai/generate', { prompt }),
}

export const usageApi = {
  getStatus: () => api.get('/usage/status'),
  getHistory: (page = 0, size = 10) => api.get(`/usage/history?page=${page}&size=${size}`),
  getWeekly: () => api.get('/usage/weekly'),
}
