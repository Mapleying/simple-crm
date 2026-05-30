import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getActivities, createActivity, deleteActivity } from '../../api/activities.js';
import { getContacts } from '../../api/contacts.js';
import { getDeals } from '../../api/deals.js';
import PageHeader from '../../components/PageHeader.jsx';
import ActivityTypeBadge from '../../components/ActivityTypeBadge.jsx';
import Modal from '../../components/Modal.jsx';

const TYPES = ['', 'CALL', 'EMAIL', 'MEETING', 'NOTE'];

function ActivityForm({ onSubmit, loading }) {
  const [form, setForm] = useState({ type: 'NOTE', subject: '', body: '', contactId: '', dealId: '' });
  const { data: contacts } = useQuery({ queryKey: ['contacts', { limit: 100 }], queryFn: () => getContacts({ limit: 100 }) });
  const { data: deals } = useQuery({ queryKey: ['deals', { limit: 100 }], queryFn: () => getDeals({ limit: 100 }) });
  const f = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-3">
      <div>
        <label className="label">Type</label>
        <select className="input" value={form.type} onChange={f('type')}>
          {['NOTE', 'CALL', 'EMAIL', 'MEETING'].map(t => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div><label className="label">Subject *</label><input className="input" required value={form.subject} onChange={f('subject')} /></div>
      <div><label className="label">Notes</label><textarea className="input" rows={3} value={form.body} onChange={f('body')} /></div>
      <div>
        <label className="label">Contact</label>
        <select className="input" value={form.contactId} onChange={f('contactId')}>
          <option value="">None</option>
          {contacts?.items?.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Deal</label>
        <select className="input" value={form.dealId} onChange={f('dealId')}>
          <option value="">None</option>
          {deals?.items?.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}
        </select>
      </div>
      <button className="btn-primary w-full mt-2" disabled={loading}>{loading ? 'Saving…' : 'Log activity'}</button>
    </form>
  );
}

export default function Activities() {
  const qc = useQueryClient();
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);

  const params = { type: typeFilter || undefined, page, limit: 20 };
  const { data, isLoading } = useQuery({ queryKey: ['activities', params], queryFn: () => getActivities(params) });

  const createMutation = useMutation({
    mutationFn: createActivity,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['activities'] }); setShowModal(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteActivity,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['activities'] }),
  });

  return (
    <div>
      <PageHeader
        title="Activities"
        action={<button className="btn-primary" onClick={() => setShowModal(true)}>+ Log activity</button>}
      />
      <div className="p-6">
        <div className="flex gap-2 mb-4">
          {TYPES.map(t => (
            <button
              key={t}
              onClick={() => { setTypeFilter(t); setPage(1); }}
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${typeFilter === t ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 hover:border-blue-400'}`}
            >
              {t || 'All'}
            </button>
          ))}
        </div>

        <div className="card">
          {isLoading && <p className="px-4 py-6 text-center text-gray-400">Loading…</p>}
          {!isLoading && data?.items?.length === 0 && (
            <p className="px-4 py-6 text-center text-gray-400">No activities found.</p>
          )}
          <ul className="divide-y">
            {data?.items?.map(a => (
              <li key={a.id} className="px-4 py-3 flex items-start gap-3">
                <ActivityTypeBadge type={a.type} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{a.subject}</p>
                  {a.body && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{a.body}</p>}
                  <p className="text-xs text-gray-400 mt-0.5 flex flex-wrap gap-2">
                    <span>{a.user.name} · {new Date(a.activityDate).toLocaleDateString()}</span>
                    {a.contact && <Link to={`/contacts/${a.contact.id}`} className="text-blue-600 hover:underline">{a.contact.firstName} {a.contact.lastName}</Link>}
                    {a.deal && <Link to={`/deals/${a.deal.id}`} className="text-blue-600 hover:underline">{a.deal.title}</Link>}
                  </p>
                </div>
                <button
                  onClick={() => window.confirm('Delete activity?') && deleteMutation.mutate(a.id)}
                  className="text-red-400 hover:text-red-600 text-xs shrink-0"
                >Delete</button>
              </li>
            ))}
          </ul>
        </div>

        {data && (
          <div className="mt-4 flex items-center gap-3 text-sm text-gray-500">
            <button className="btn-secondary px-3 py-1" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</button>
            <span>Page {page} of {Math.ceil(data.total / data.limit) || 1}</span>
            <button className="btn-secondary px-3 py-1" disabled={page * data.limit >= data.total} onClick={() => setPage(p => p + 1)}>Next</button>
          </div>
        )}
      </div>
      {showModal && (
        <Modal title="Log Activity" onClose={() => setShowModal(false)}>
          <ActivityForm onSubmit={createMutation.mutate} loading={createMutation.isPending} />
        </Modal>
      )}
    </div>
  );
}
