import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getContacts } from '../api/contacts.js';
import { getCompanies } from '../api/companies.js';
import { getDeals } from '../api/deals.js';
import { getActivities } from '../api/activities.js';
import PageHeader from '../components/PageHeader.jsx';
import ActivityTypeBadge from '../components/ActivityTypeBadge.jsx';
import StageBadge from '../components/StageBadge.jsx';

function StatCard({ label, value, to }) {
  return (
    <Link to={to} className="card p-6 hover:shadow-md transition-shadow">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-3xl font-bold mt-1">{value ?? '—'}</p>
    </Link>
  );
}

export default function Dashboard() {
  const { data: contacts } = useQuery({ queryKey: ['contacts', {}], queryFn: () => getContacts({ limit: 1 }) });
  const { data: companies } = useQuery({ queryKey: ['companies', {}], queryFn: () => getCompanies({ limit: 1 }) });
  const { data: deals } = useQuery({ queryKey: ['deals', {}], queryFn: () => getDeals({ limit: 100 }) });
  const { data: activities } = useQuery({ queryKey: ['activities', { limit: 10 }], queryFn: () => getActivities({ limit: 10 }) });

  const openDeals = deals?.items?.filter(d => !['WON', 'LOST'].includes(d.stage));
  const pipelineValue = openDeals?.reduce((sum, d) => sum + (Number(d.value) || 0), 0) ?? 0;

  return (
    <div>
      <PageHeader title="Dashboard" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Contacts" value={contacts?.total} to="/contacts" />
          <StatCard label="Companies" value={companies?.total} to="/companies" />
          <StatCard label="Open Deals" value={openDeals?.length} to="/deals" />
          <StatCard
            label="Pipeline Value"
            value={pipelineValue ? `$${pipelineValue.toLocaleString()}` : '$0'}
            to="/deals"
          />
        </div>

        <div className="card">
          <div className="px-6 py-4 border-b font-semibold">Recent Activities</div>
          {activities?.items?.length === 0 && (
            <p className="px-6 py-4 text-sm text-gray-400">No activities yet.</p>
          )}
          <ul className="divide-y">
            {activities?.items?.map(a => (
              <li key={a.id} className="px-6 py-3 flex items-start gap-3">
                <ActivityTypeBadge type={a.type} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{a.subject}</p>
                  <p className="text-xs text-gray-400">
                    {a.user.name} · {new Date(a.activityDate).toLocaleDateString()}
                    {a.deal && <> · <Link to={`/deals/${a.deal.id}`} className="text-blue-600 hover:underline">{a.deal.title}</Link></>}
                    {a.contact && <> · <Link to={`/contacts/${a.contact.id}`} className="text-blue-600 hover:underline">{a.contact.firstName} {a.contact.lastName}</Link></>}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {deals?.items?.length > 0 && (
          <div className="card">
            <div className="px-6 py-4 border-b font-semibold">Recent Deals</div>
            <ul className="divide-y">
              {deals.items.slice(0, 5).map(d => (
                <li key={d.id} className="px-6 py-3 flex items-center justify-between">
                  <Link to={`/deals/${d.id}`} className="text-sm font-medium hover:text-blue-600">{d.title}</Link>
                  <div className="flex items-center gap-3">
                    {d.value && <span className="text-sm text-gray-500">${Number(d.value).toLocaleString()}</span>}
                    <StageBadge stage={d.stage} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
