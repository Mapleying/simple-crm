import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getDeal, updateDeal, deleteDeal, updateDealStage } from '../../api/deals.js';
import { createActivity } from '../../api/activities.js';
import PageHeader from '../../components/PageHeader.jsx';
import StageBadge from '../../components/StageBadge.jsx';
import ActivityTypeBadge from '../../components/ActivityTypeBadge.jsx';
import Modal from '../../components/Modal.jsx';

const STAGES = ['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'];

function ActivityForm({ dealId, onSuccess }) {
  const [form, setForm] = useState({ type: 'NOTE', subject: '', body: '' });
  const mutation = useMutation({ mutationFn: createActivity, onSuccess });
  const f = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate({ ...form, dealId }); }} className="space-y-3">
      <div>
        <label className="label">Type</label>
        <select className="input" value={form.type} onChange={f('type')}>
          {['NOTE', 'CALL', 'EMAIL', 'MEETING'].map(t => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div><label className="label">Subject *</label><input className="input" required value={form.subject} onChange={f('subject')} /></div>
      <div><label className="label">Notes</label><textarea className="input" rows={3} value={form.body} onChange={f('body')} /></div>
      <button className="btn-primary w-full" disabled={mutation.isPending}>{mutation.isPending ? 'Saving…' : 'Log activity'}</button>
    </form>
  );
}

export default function DealDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [showActivity, setShowActivity] = useState(false);

  const { data: deal, isLoading } = useQuery({
    queryKey: ['deal', id],
    queryFn: () => getDeal(id),
  });

  const stageMutation = useMutation({
    mutationFn: (stage) => updateDealStage(id, stage),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['deal', id] }),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteDeal(id),
    onSuccess: () => navigate('/deals'),
  });

  if (isLoading) return <div className="p-6 text-gray-400">Loading…</div>;
  if (!deal) return <div className="p-6 text-gray-400">Deal not found.</div>;

  return (
    <div>
      <PageHeader
        title={deal.title}
        action={
          <div className="flex gap-2">
            <button className="btn-danger" onClick={() => window.confirm('Delete deal?') && deleteMutation.mutate()}>Delete</button>
          </div>
        }
      />
      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <div className="card p-4 space-y-3">
            <InfoRow label="Value" value={deal.value ? `$${Number(deal.value).toLocaleString()}` : null} />
            <InfoRow label="Stage" value={<StageBadge stage={deal.stage} />} />
            <InfoRow label="Expected close" value={deal.expectedCloseDate ? new Date(deal.expectedCloseDate).toLocaleDateString() : null} />
            <InfoRow label="Contact" value={deal.contact ? <Link to={`/contacts/${deal.contact.id}`} className="text-blue-600 hover:underline">{deal.contact.firstName} {deal.contact.lastName}</Link> : null} />
            <InfoRow label="Company" value={deal.company ? <Link to={`/companies/${deal.company.id}`} className="text-blue-600 hover:underline">{deal.company.name}</Link> : null} />
            <InfoRow label="Owner" value={deal.owner?.name} />
          </div>

          <div className="card p-4">
            <p className="text-xs font-medium text-gray-500 mb-2">Move stage</p>
            <div className="flex flex-wrap gap-1">
              {STAGES.map(s => (
                <button
                  key={s}
                  onClick={() => stageMutation.mutate(s)}
                  disabled={s === deal.stage || stageMutation.isPending}
                  className={`text-xs px-2 py-1 rounded border transition-colors ${s === deal.stage ? 'bg-blue-100 border-blue-400 text-blue-700 font-semibold' : 'border-gray-300 hover:border-blue-400 hover:text-blue-600'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="card">
            <div className="px-4 py-3 border-b flex items-center justify-between">
              <span className="font-semibold">Activities</span>
              <button className="btn-secondary text-xs px-2 py-1" onClick={() => setShowActivity(true)}>+ Log activity</button>
            </div>
            {deal.activities?.length === 0
              ? <p className="px-4 py-4 text-sm text-gray-400">No activities yet.</p>
              : <ul className="divide-y">
                  {deal.activities.map(a => (
                    <li key={a.id} className="px-4 py-3 flex gap-3">
                      <ActivityTypeBadge type={a.type} />
                      <div>
                        <p className="text-sm font-medium">{a.subject}</p>
                        {a.body && <p className="text-xs text-gray-500 mt-0.5">{a.body}</p>}
                        <p className="text-xs text-gray-400 mt-0.5">{a.user.name} · {new Date(a.activityDate).toLocaleDateString()}</p>
                      </div>
                    </li>
                  ))}
                </ul>
            }
          </div>
        </div>
      </div>
      {showActivity && (
        <Modal title="Log Activity" onClose={() => setShowActivity(false)}>
          <ActivityForm dealId={id} onSuccess={() => { setShowActivity(false); qc.invalidateQueries({ queryKey: ['deal', id] }); }} />
        </Modal>
      )}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <div className="text-sm text-gray-800">{value || '—'}</div>
    </div>
  );
}
