export default function StatusCard({ title, value, subtitle, icon: Icon, accent }) {
  return (
    <div className="card flex items-start gap-4">
      {Icon && (
        <div className={`p-2.5 rounded-lg ${accent || 'bg-blue-900/40'}`}>
          <Icon size={20} className="text-blue-400" />
        </div>
      )}
      <div>
        <p className="text-sm text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-white mt-0.5">{value}</p>
        {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
      </div>
    </div>
  )
}
