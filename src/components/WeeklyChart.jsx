import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts'

export default function WeeklyChart({ data }) {
  const formatted = data.map(d => ({
    date: new Date(d.usageDate).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' }),
    Requests: d.totalRequests,
    Tokens: d.totalTokens,
  }))

  return (
    <div className="card">
      <h3 className="text-sm font-semibold text-gray-400 mb-4">7-Day Usage</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={formatted} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
          <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} />
          <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} />
          <Tooltip
            contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
            labelStyle={{ color: '#e5e7eb' }}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: '#9ca3af' }} />
          <Bar dataKey="Requests" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Tokens" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
