'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import Modal from '@/components/Modal'
import { createCompany, deleteCompany } from '@/app/actions/companies'

interface Props {
  companies: any[]
  total: number
  page: number
  limit: number
  q: string
}

const EMPTY = { name: '', website: '', industry: '', phone: '', address: '' }

export default function CompaniesClient({ companies, total, page, limit, q }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [showModal, setShowModal] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [form, setForm] = useState(EMPTY)
  const f = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }))

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value); else params.delete(key)
    if (key !== 'page') params.set('page', '1')
    router.push(`?${params.toString()}`)
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      await createCompany(form)
      setShowModal(false)
      setForm(EMPTY)
    })
  }

  function handleDelete(id: string) {
    if (!confirm('Delete this company?')) return
    startTransition(() => deleteCompany(id))
  }

  const totalPages = Math.ceil(total / limit) || 1

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <input
          className="input max-w-xs"
          placeholder="Search companies…"
          defaultValue={q}
          onChange={e => updateParam('q', e.target.value)}
        />
        <button className="btn-primary" onClick={() => setShowModal(true)}>+ Add company</button>
      </div>

      <div className="card overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              {['Name', 'Industry', 'Contacts', 'Deals', ''].map(h => (
                <th key={h} className="px-4 py-3 text-left font-medium text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {companies.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No companies found.</td></tr>
            )}
            {companies.map(c => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">
                  <Link href={`/companies/${c.id}`} className="hover:text-blue-600">{c.name}</Link>
                </td>
                <td className="px-4 py-3 text-gray-500">{c.industry || '—'}</td>
                <td className="px-4 py-3 text-gray-500">{c.contactCount ?? 0}</td>
                <td className="px-4 py-3 text-gray-500">{c.dealCount ?? 0}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => handleDelete(c.id)} className="text-red-500 hover:text-red-700 text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center gap-3 text-sm text-gray-500">
        <button className="btn-secondary px-3 py-1" disabled={page === 1} onClick={() => updateParam('page', String(page - 1))}>Prev</button>
        <span>Page {page} of {totalPages}</span>
        <button className="btn-secondary px-3 py-1" disabled={page >= totalPages} onClick={() => updateParam('page', String(page + 1))}>Next</button>
        <span className="ml-auto text-gray-400">{total} total</span>
      </div>

      {showModal && (
        <Modal title="Add Company" onClose={() => setShowModal(false)}>
          <form onSubmit={handleCreate} className="space-y-3">
            <div><label className="label">Name *</label><input className="input" required value={form.name} onChange={f('name')} /></div>
            <div><label className="label">Website</label><input className="input" type="url" value={form.website} onChange={f('website')} /></div>
            <div><label className="label">Industry</label><input className="input" value={form.industry} onChange={f('industry')} /></div>
            <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={f('phone')} /></div>
            <div><label className="label">Address</label><input className="input" value={form.address} onChange={f('address')} /></div>
            <button className="btn-primary w-full mt-2" type="submit" disabled={isPending}>
              {isPending ? 'Saving…' : 'Add company'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}
