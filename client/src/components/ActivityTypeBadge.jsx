const COLORS = {
  CALL: 'bg-green-100 text-green-700',
  EMAIL: 'bg-blue-100 text-blue-700',
  MEETING: 'bg-purple-100 text-purple-700',
  NOTE: 'bg-gray-100 text-gray-700',
};

export default function ActivityTypeBadge({ type }) {
  return (
    <span className={`badge ${COLORS[type] || 'bg-gray-100 text-gray-700'}`}>
      {type}
    </span>
  );
}
