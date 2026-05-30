import type { Stage } from '@/lib/types'

const COLORS: Record<Stage, string> = {
  LEAD:        'bg-gray-100 text-gray-700',
  QUALIFIED:   'bg-blue-100 text-blue-700',
  PROPOSAL:    'bg-yellow-100 text-yellow-700',
  NEGOTIATION: 'bg-orange-100 text-orange-700',
  WON:         'bg-green-100 text-green-700',
  LOST:        'bg-red-100 text-red-700',
}

export default function StageBadge({ stage }: { stage: Stage }) {
  return <span className={`badge ${COLORS[stage]}`}>{stage}</span>
}
