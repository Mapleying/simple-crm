import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getContact, updateContact, deleteContact } from '../../api/contacts.js';
import { createActivity } from '../../api/activities.js';
import PageHeader from '../../components/PageHeader.jsx';
import StageBadge from '../../components/StageBadge.jsx';
import ActivityTypeBadge from '../../components/ActivityTypeBadge.jsx';
import Modal from '../../components/Modal.jsx';

function ActivityForm({ contactId, onSuccess }) {
  const [form, setForm] = useState({ type: 'NOTE', subject: '', body: '' });
  const mutation = useMutation({ mutationFn: createActivity, onSuccess });
  const f = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate({ ...form, contactId }); }} className="space-y-3">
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

export default function ContactDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [editMode, setEditMode] = useState(false);
  const [showActivity, setShowActivity] = useState(false);
  const [form, setForm] = useState(null);

  const { data: contact, isLoading } = useQuery({
    queryKey: ['contact', id],
    queryFn: () => getContact(id),
    onSuccess: (d) => { if (!form) setForm({ firstName: d.firstName, lastName: d.lastName, email: d.email || '', phone: d.phone || '', title: d.title || '' }); },
  });

  const updateMutation = useMutation({
    mutationFn: (data) => updateContact(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['contact', id] }); setEditMode(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteContact(id),
    onSuccess: () => navigate('/contacts'),
  });

  if (isLoading) return <div className="p-6 text-gray-400">Loading…</div>;
  if (!contact) return <div className="p-6 text-gray-400">Contact not found.</div>;

  const displayForm = form || { firstName: contact.firstName, lastName: contact.lastName, email: contact.email || '', phone: contact.phone || '', title: contact.title || '' };
  const f = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));

  return (
    <div>
      <PageHeader
        title={`${contact.firstName} ${contact.lastName}`}
        action={
          <div className="flex gap-2">
            {editMode
              ? <>
                  <button className="btn-secondary" onClick={() => setEditMode(false)}>Cancel</button>
                  <button className="btn-primary" onClick={() => updateMutation.mutate(displayForm)}>Save</button>
                </>
              : <>
                  <button className="btn-secondary" onClick={() => { setForm({ firstName: contact.firstName, lastName: contact.lastName, email: contact.email || '', phone: contact.phone || '', title: contact.title || '' }); setEditMode(true); }}>Edit</button>
                  <button className="btn-danger" onClick={() => window.confirm('Delete contact?') && deleteMutation.mutate()}>Delete</button>
                </>
            }
          </div>
        }
      />
      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="card p-4 space-y-3">
            {editMode ? (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div><label className="label">First name</label><input className="input" value={displayForm.firstName} onChange={f('firstName')} /></div>
                  <div><label className="label">Last name</label><input className="input" value={displayForm.lastName} onChange={f('lastName')} /></div>
                </div>
                <div><label className="label">Email</label><input className="input" value={displayForm.email} onChange={f('email')} /></div>
                <div><label className="label">Phone</label><input className="input" value={displayForm.phone} onChange={f('phone')} /></div>
                <div><label className="label">Title</label><input className="input" value={displayForm.title} onChange={f('title')} /></div>
              </>
            ) : (
              <>
                <InfoRow label="Email" value={contact.email} />
                <InfoRow label="Phone" value={contact.phone} />
                <InfoRow label="Title" value={contact.title} />
                <InfoRow label="Company" value={contact.company ? <Link to={`/companies/${contact.company.id}`} className="text-blue-600 hover:underline">{contact.company.name}</Link> : null} />
                <InfoRow label="Owner" value={contact.owner?.name} />
              </>
            )}
          </div>

          {contact.deals?.length > 0 && (
            <div className="card">
              <div className="px-4 py-3 border-b text-sm font-semibold">Deals</div>
              <ul className="divide-y">
                {contact.deals.map(d => (
                  <li key={d.id} className="px-4 py-2 flex items-center justify-between">
                    <Link to={`/deals/${d.id}`} className="text-sm hover:text-blue-600">{d.title}</Link>
                    <StageBadge stage={d.stage} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <div className="card">
            <div className="px-4 py-3 border-b flex items-center justify-between">
              <span className="font-semibold">Activities</span>
              <button className="btn-secondary text-xs px-2 py-1" onClick={() => setShowActivity(true)}>+ Log activity</button>
            </div>
            {contact.activities?.length === 0
              ? <p className="px-4 py-4 text-sm text-gray-400">No activities yet.</p>
              : <ul className="divide-y">
                  {contact.activities.map(a => (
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
          <ActivityForm contactId={id} onSuccess={() => { setShowActivity(false); qc.invalidateQueries({ queryKey: ['contact', id] }); }} />
        </Modal>
      )}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-sm text-gray-800">{value || '—'}</p>
    </div>
  );
}
