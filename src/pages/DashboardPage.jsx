import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useUsageStatus } from '../hooks/useUsageStatus'
import { aiApi, usageApi } from '../services/api'
import UsageGauge from '../components/UsageGauge'
import StatusCard from '../components/StatusCard'
import WeeklyChart from '../components/WeeklyChart'
import PlanBadge from '../components/PlanBadge'
import { Send, Activity, Clock, Zap, Database, RefreshCw, AlertTriangle } from 'lucide-react'

export default function DashboardPage() {
  const { user } = useAuth()
  const { status, loading: statusLoading, refresh } = useUsageStatus(true)

  const [prompt, setPrompt] = useState('')
  const [response, setResponse] = useState(null)
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState('')
  const [weeklyData, setWeeklyData] = useState([])
  const [history, setHistory] = useState([])

  useEffect(() => {
    usageApi.getWeekly().then(r => setWeeklyData(r.data)).catch(() => {})
    usageApi.getHistory(0, 5).then(r => setHistory(r.data.content || [])).catch(() => {})
  }, [])

  const handleGenerate = async (e) => {
    e.preventDefault()
    if (!prompt.trim()) return
    setGenerating(true)
    setGenError('')
    setResponse(null)

    try {
      const { data } = await aiApi.generate(prompt)
      setResponse(data)
      refresh() // actualizar estado de consumo inmediatamente
      // Refrescar historial
      usageApi.getHistory(0, 5).then(r => setHistory(r.data.content || [])).catch(() => {})
    } catch (err) {
      const msg = err.response?.data?.message || 'Request failed'
      const code = err.response?.data?.code
      setGenError(code === 'RATE_LIMIT_EXCEEDED' ? `⚠️ ${msg}` : msg)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            Welcome back, <span className="text-white">{user?.username}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <PlanBadge plan={user?.plan} />
          <button onClick={refresh} className="text-gray-500 hover:text-white transition-colors" title="Refresh">
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {status && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatusCard
            title="Requests Today"
            value={status.requestsToday}
            subtitle={`of ${status.maxRequestsPerDay} daily limit`}
            icon={Activity}
          />
          <StatusCard
            title="This Minute"
            value={status.requestsThisMinute}
            subtitle={`of ${status.maxRequestsPerMinute} per minute`}
            icon={Clock}
          />
          <StatusCard
            title="Tokens Today"
            value={status.totalTokensToday.toLocaleString()}
            subtitle={`max ${status.maxTokensPerRequest} per request`}
            icon={Zap}
            accent="bg-purple-900/40"
          />
          <StatusCard
            title="Plan"
            value={status.plan}
            subtitle={status.resetInfo}
            icon={Database}
            accent="bg-green-900/40"
          />
        </div>
      )}

      {/* Usage Gauges — tiempo real */}
      {status && (
        <div className="card space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white">Quota Usage</h2>
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse inline-block" />
              Live · updates every 5s
            </span>
          </div>

          {status.rateLimited && (
            <div className="flex items-center gap-2 bg-red-900/20 border border-red-800 text-red-400 text-sm px-4 py-3 rounded-lg">
              <AlertTriangle size={16} />
              Rate limit reached. Requests are being blocked.
            </div>
          )}

          <UsageGauge
            label="Daily Requests"
            current={status.requestsToday}
            max={status.maxRequestsPerDay}
            percent={status.dailyUsagePercent}
          />
          <UsageGauge
            label="Per-Minute Requests"
            current={status.requestsThisMinute}
            max={status.maxRequestsPerMinute}
            percent={status.minuteUsagePercent}
            colorClass="bg-purple-500"
          />
        </div>
      )}

      {/* AI Generator */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-white">Generate Text</h2>

        <form onSubmit={handleGenerate} className="space-y-3">
          <textarea
            className="input-field resize-none h-28"
            placeholder="Enter your prompt here..."
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            maxLength={2000}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">{prompt.length}/2000</span>
            <button
              type="submit"
              className="btn-primary flex items-center gap-2"
              disabled={generating || !prompt.trim()}
            >
              <Send size={16} />
              {generating ? 'Generating...' : 'Generate'}
            </button>
          </div>
        </form>

        {genError && (
          <div className="bg-red-900/20 border border-red-800 text-red-400 text-sm px-4 py-3 rounded-lg">
            {genError}
          </div>
        )}

        {response && (
          <div className="space-y-3">
            <div className="bg-gray-800/60 border border-gray-700 rounded-lg p-4">
              <p className="text-sm text-gray-300 leading-relaxed">{response.generatedText}</p>
            </div>
            <div className="flex gap-4 text-xs text-gray-500">
              <span>Tokens used: <span className="text-gray-300">{response.tokensUsed}</span></span>
              <span>Plan: <span className="text-gray-300">{response.usageStatus?.plan}</span></span>
            </div>
          </div>
        )}
      </div>

      {/* Weekly Chart + History */}
      <div className="grid lg:grid-cols-2 gap-6">
        {weeklyData.length > 0 && <WeeklyChart data={weeklyData} />}

        <div className="card">
          <h3 className="text-sm font-semibold text-gray-400 mb-4">Recent Requests</h3>
          {history.length === 0 ? (
            <p className="text-gray-600 text-sm text-center py-6">No requests yet</p>
          ) : (
            <div className="space-y-2">
              {history.map(log => (
                <div key={log.id} className="flex items-start justify-between gap-3 py-2 border-b border-gray-800 last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-300 truncate">{log.prompt}</p>
                    <p className="text-xs text-gray-600 mt-0.5">
                      {new Date(log.createdAt).toLocaleString()} · {log.tokensUsed} tokens
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
                    log.status === 'SUCCESS'
                      ? 'bg-green-900/40 text-green-400'
                      : 'bg-red-900/40 text-red-400'
                  }`}>
                    {log.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
