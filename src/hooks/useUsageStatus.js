import { useState, useEffect, useCallback, useRef } from 'react'
import { usageApi } from '../services/api'

/**
 * Hook que mantiene el estado de consumo actualizado.
 * Usa polling cada 5 segundos como estrategia compatible con JWT en SSE.
 * (SSE nativo del browser no permite headers de autorización)
 */
export function useUsageStatus(autoRefresh = true) {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const intervalRef = useRef(null)

  const fetchStatus = useCallback(async () => {
    try {
      const { data } = await usageApi.getStatus()
      setStatus(data)
      setError(null)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch usage status')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStatus()

    if (autoRefresh) {
      intervalRef.current = setInterval(fetchStatus, 5000)
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [fetchStatus, autoRefresh])

  return { status, loading, error, refresh: fetchStatus }
}
