import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getContacts, createContact, deleteContact } from '../../api/contacts.js';
import { getCompanies } from '../../api/companies.js';
import PageHeader from '../../components/PageHeader.jsx';
import Modal from '../../components/Modal.jsx';

function ContactForm({ onSubmit, loading }) {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', title: '', companyId: '' });
  const { data: companies } = useQuery({ queryKey: ['companies', { limit: 100 }], queryFn: () => getCompanies({ limit: 100 }) });
  const f = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">First name *</label><input className="input" required value={form.firstName} onChange={f('firstName')} /></div>
        <div><label className="label">Last name *</label><input className="input" required value={form.lastName} onChange={f('lastName')} /></div>
      </div>
      <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={f('email')} /></div>
      <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={f('phone')} /></div>
      <div><label className="label">Title</label><input className="input" value={form.title} onChange={f('title')} /></div>
      <div>
        <label className="label">Company</label>
        <select className="input" value={form.companyId} onChange={f('companyId')}>
          <option value="">None</option>
          {companies?.items?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <button className="btn-primary w-full mt-2" type="submit" disabled={loading}>
        {loading ? 'Saving…' : 'Add contact'}
      </button>
    </form>
  );
}

export default function ContactsList() {
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [page, setPage] = useState(1);

  const params = { q: q || undefined, page, limit: 20 };
  const { data, isLoading } = useQuery({ queryKey: ['contacts', params], queryFn: () => getContacts(params) });

  const createMutation = useMutation({
    mutationFn: createContact,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['contacts'] }); setShowModal(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteContact,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['contacts'] }),
  });

  return (
    <div>
      <PageHeader
        title="Contacts"
        action={<button className="btn-primary" onClick={() => setShowModal(true)}>+ Add contact</button>}
      />
      <div className="p-6">
        <input
          className="input max-w-xs mb-4"
          placeholder="Search by name or email…"
          value={q}
          onChange={e => { setQ(e.target.value); setPage(1); }}
        />
        <div className="card overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Name</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Email</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Title</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Company</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {isLoading && <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">Loading…</td></tr>}
              {!isLoading && data?.items?.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No contacts found.</td></tr>
              )}
              {data?.items?.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <Link to={`/contacts/${c.id}`} className="font-medium hover:text-blue-600">
                      {c.firstName} {c.lastName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{c.email || '—'}</td>
                  <td className="px-4 py-3 text-gray-500">{c.title || '—'}</td>
                  <td className="px-4 py-3">
                    {c.company ? (
                      <Link to={`/companies/${c.company.id}`} className="text-blue-600 hover:underline">{c.company.name}</Link>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => window.confirm('Delete this contact?') && deleteMutation.mutate(c.id)}
                      className="text-red-500 hover:text-red-700 text-xs"
                    >Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
        <Modal title="Add Contact" onClose={() => setShowModal(false)}>
          <ContactForm onSubmit={createMutation.mutate} loading={createMutation.isPending} />
        </Modal>
      )}
    </div>
  );
}
