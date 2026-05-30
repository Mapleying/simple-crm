import type { ActivityType } from '@/lib/types'

const COLORS: Record<ActivityType, string> = {
  CALL:    'bg-blue-100 text-blue-700',
  EMAIL:   'bg-purple-100 text-purple-700',
  MEETING: 'bg-green-100 text-green-700',
  NOTE:    'bg-gray-100 text-gray-700',
}

export default function ActivityTypeBadge({ type }: { type: ActivityType }) {
  return <span className={`badge ${COLORS[type]}`}>{type}</span>
}
