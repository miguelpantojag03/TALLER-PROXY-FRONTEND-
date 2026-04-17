const PLAN_STYLES = {
  FREE:       'bg-gray-700 text-gray-300',
  PRO:        'bg-blue-900 text-blue-300',
  ENTERPRISE: 'bg-purple-900 text-purple-300',
}

export default function PlanBadge({ plan }) {
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${PLAN_STYLES[plan] || PLAN_STYLES.FREE}`}>
      {plan}
    </span>
  )
}
