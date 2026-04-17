/**
 * Barra de progreso circular/lineal que muestra el porcentaje de uso.
 */
export default function UsageGauge({ label, current, max, percent, colorClass }) {
  const getColor = () => {
    if (percent >= 90) return 'bg-red-500'
    if (percent >= 70) return 'bg-yellow-500'
    return colorClass || 'bg-blue-500'
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-gray-400">{label}</span>
        <span className="font-mono text-gray-200">
          {current} <span className="text-gray-500">/ {max}</span>
        </span>
      </div>
      <div className="h-2.5 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${getColor()}`}
          style={{ width: `${Math.min(percent, 100)}%` }}
        />
      </div>
      <div className="text-right text-xs text-gray-500">{percent.toFixed(1)}%</div>
    </div>
  )
}
