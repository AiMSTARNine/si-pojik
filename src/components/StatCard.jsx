const colorMap = {
  emerald: {
    bg: 'bg-emerald-50',
    icon: 'bg-emerald-100 text-emerald-600',
    accent: 'text-emerald-600',
  },
  amber: {
    bg: 'bg-amber-50',
    icon: 'bg-amber-100 text-amber-600',
    accent: 'text-amber-600',
  },
  blue: {
    bg: 'bg-blue-50',
    icon: 'bg-blue-100 text-blue-600',
    accent: 'text-blue-600',
  },
}

export default function StatCard({ title, value, subtitle, icon: Icon, color }) {
  const c = colorMap[color] || colorMap.emerald

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className={`text-3xl font-bold mt-1 ${c.accent}`}>{value}</p>
        </div>
        <div className={`p-3 rounded-xl ${c.icon}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <p className="text-xs text-gray-400 mt-3">{subtitle}</p>
    </div>
  )
}
