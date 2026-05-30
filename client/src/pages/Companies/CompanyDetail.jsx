import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getCompany, updateCompany, deleteCompany } from '../../api/companies.js';
import PageHeader from '../../components/PageHeader.jsx';
import StageBadge from '../../components/StageBadge.jsx';

export default function CompanyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(null);

  const { data: company, isLoading } = useQuery({
    queryKey: ['company', id],
    queryFn: () => getCompany(id),
  });

  const updateMutation = useMutation({
    mutationFn: (data) => updateCompany(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['company', id] }); setEditMode(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteCompany(id),
    onSuccess: () => navigate('/companies'),
  });

  if (isLoading) return <div className="p-6 text-gray-400">Loading…</div>;
  if (!company) return <div className="p-6 text-gray-400">Company not found.</div>;

  const displayForm = form || { name: company.name, website: company.website || '', industry: company.industry || '', phone: company.phone || '', address: company.address || '' };
  const f = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));

  return (
    <div>
      <PageHeader
        title={company.name}
        action={
          <div className="flex gap-2">
            {editMode
              ? <>
                  <button className="btn-secondary" onClick={() => setEditMode(false)}>Cancel</button>
                  <button className="btn-primary" onClick={() => updateMutation.mutate(displayForm)}>Save</button>
                </>
              : <>
                  <button className="btn-secondary" onClick={() => { setForm({ name: company.name, website: company.website || '', industry: company.industry || '', phone: company.phone || '', address: company.address || '' }); setEditMode(true); }}>Edit</button>
                  <button className="btn-danger" onClick={() => window.confirm('Delete company?') && deleteMutation.mutate()}>Delete</button>
                </>
            }
          </div>
        }
      />
      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-4 space-y-3">
          {editMode ? (
            <>
              <div><label className="label">Name</label><input className="input" value={displayForm.name} onChange={f('name')} /></div>
              <div><label className="label">Website</label><input className="input" type="url" value={displayForm.website} onChange={f('website')} /></div>
              <div><label className="label">Industry</label><input className="input" value={displayForm.industry} onChange={f('industry')} /></div>
              <div><label className="label">Phone</label><input className="input" value={displayForm.phone} onChange={f('phone')} /></div>
              <div><label className="label">Address</label><input className="input" value={displayForm.address} onChange={f('address')} /></div>
            </>
          ) : (
            <>
              <InfoRow label="Website" value={company.website ? <a href={company.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">{company.website}</a> : null} />
              <InfoRow label="Industry" value={company.industry} />
              <InfoRow label="Phone" value={company.phone} />
              <InfoRow label="Address" value={company.address} />
              <InfoRow label="Owner" value={company.owner?.name} />
            </>
          )}
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="card">
            <div className="px-4 py-3 border-b font-semibold text-sm">Contacts ({company.contacts?.length ?? 0})</div>
            {company.contacts?.length === 0
              ? <p className="px-4 py-3 text-sm text-gray-400">No contacts.</p>
              : <ul className="divide-y">
                  {company.contacts.map(c => (
                    <li key={c.id} className="px-4 py-2 flex items-center justify-between">
                      <Link to={`/contacts/${c.id}`} className="text-sm hover:text-blue-600">{c.firstName} {c.lastName}</Link>
                      <span className="text-xs text-gray-400">{c.email}</span>
                    </li>
                  ))}
                </ul>
            }
          </div>

          <div className="card">
            <div className="px-4 py-3 border-b font-semibold text-sm">Deals ({company.deals?.length ?? 0})</div>
            {company.deals?.length === 0
              ? <p className="px-4 py-3 text-sm text-gray-400">No deals.</p>
              : <ul className="divide-y">
                  {company.deals.map(d => (
                    <li key={d.id} className="px-4 py-2 flex items-center justify-between">
                      <Link to={`/deals/${d.id}`} className="text-sm hover:text-blue-600">{d.title}</Link>
                      <div className="flex items-center gap-2">
                        {d.value && <span className="text-xs text-gray-500">${Number(d.value).toLocaleString()}</span>}
                        <StageBadge stage={d.stage} />
                      </div>
                    </li>
                  ))}
                </ul>
            }
          </div>
        </div>
      </div>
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
