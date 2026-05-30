export default function PageHeader({ title, action }) {
  return (
    <div className="flex items-center justify-between px-6 py-5 border-b bg-white">
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      {action && <div>{action}</div>}
    </div>
  );
}
