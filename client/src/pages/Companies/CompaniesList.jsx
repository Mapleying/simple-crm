import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getCompanies, createCompany, deleteCompany } from '../../api/companies.js';
import PageHeader from '../../components/PageHeader.jsx';
import Modal from '../../components/Modal.jsx';

function CompanyForm({ onSubmit, loading }) {
  const [form, setForm] = useState({ name: '', website: '', industry: '', phone: '', address: '' });
  const f = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-3">
      <div><label className="label">Name *</label><input className="input" required value={form.name} onChange={f('name')} /></div>
      <div><label className="label">Website</label><input className="input" type="url" value={form.website} onChange={f('website')} /></div>
      <div><label className="label">Industry</label><input className="input" value={form.industry} onChange={f('industry')} /></div>
      <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={f('phone')} /></div>
      <div><label className="label">Address</label><input className="input" value={form.address} onChange={f('address')} /></div>
      <button className="btn-primary w-full mt-2" disabled={loading}>{loading ? 'Saving…' : 'Add company'}</button>
    </form>
  );
}

export default function CompaniesList() {
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [page, setPage] = useState(1);

  const params = { q: q || undefined, page, limit: 20 };
  const { data, isLoading } = useQuery({ queryKey: ['companies', params], queryFn: () => getCompanies(params) });

  const createMutation = useMutation({
    mutationFn: createCompany,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['companies'] }); setShowModal(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCompany,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['companies'] }),
  });

  return (
    <div>
      <PageHeader
        title="Companies"
        action={<button className="btn-primary" onClick={() => setShowModal(true)}>+ Add company</button>}
      />
      <div className="p-6">
        <input className="input max-w-xs mb-4" placeholder="Search companies…" value={q}
          onChange={e => { setQ(e.target.value); setPage(1); }} />
        <div className="card overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Name</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Industry</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Contacts</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Deals</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {isLoading && <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">Loading…</td></tr>}
              {!isLoading && data?.items?.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No companies found.</td></tr>
              )}
              {data?.items?.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <Link to={`/companies/${c.id}`} className="font-medium hover:text-blue-600">{c.name}</Link>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{c.industry || '—'}</td>
                  <td className="px-4 py-3 text-gray-500">{c._count?.contacts ?? 0}</td>
                  <td className="px-4 py-3 text-gray-500">{c._count?.deals ?? 0}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => window.confirm('Delete this company?') && deleteMutation.mutate(c.id)}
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
        <Modal title="Add Company" onClose={() => setShowModal(false)}>
          <CompanyForm onSubmit={createMutation.mutate} loading={createMutation.isPending} />
        </Modal>
      )}
    </div>
  );
}
