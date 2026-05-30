'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import Modal from '@/components/Modal'
import { createContact, deleteContact } from '@/app/actions/contacts'

interface Props {
  contacts: any[]
  companies: { id: string; name: string }[]
  total: number
  page: number
  limit: number
  q: string
}

const EMPTY_FORM = { first_name: '', last_name: '', email: '', phone: '', title: '', company_id: '' }

export default function ContactsClient({ contacts, companies, total, page, limit, q }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [showModal, setShowModal] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [form, setForm] = useState(EMPTY_FORM)
  const f = (k: keyof typeof EMPTY_FORM) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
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
      await createContact(form)
      setShowModal(false)
      setForm(EMPTY_FORM)
    })
  }

  function handleDelete(id: string) {
    if (!confirm('Delete this contact?')) return
    startTransition(() => deleteContact(id))
  }

  const totalPages = Math.ceil(total / limit) || 1

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <input
          className="input max-w-xs"
          placeholder="Search by name or email…"
          defaultValue={q}
          onChange={e => updateParam('q', e.target.value)}
        />
        <button className="btn-primary" onClick={() => setShowModal(true)}>+ Add contact</button>
      </div>

      <div className="card overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              {['Name', 'Email', 'Title', 'Company', ''].map(h => (
                <th key={h} className="px-4 py-3 text-left font-medium text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {contacts.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No contacts found.</td></tr>
            )}
            {contacts.map(c => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">
                  <Link href={`/contacts/${c.id}`} className="hover:text-blue-600">
                    {c.first_name} {c.last_name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-gray-500">{c.email || '—'}</td>
                <td className="px-4 py-3 text-gray-500">{c.title || '—'}</td>
                <td className="px-4 py-3">
                  {c.company
                    ? <Link href={`/companies/${c.company.id}`} className="text-blue-600 hover:underline">{c.company.name}</Link>
                    : '—'}
                </td>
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
        <Modal title="Add Contact" onClose={() => setShowModal(false)}>
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">First name *</label><input className="input" required value={form.first_name} onChange={f('first_name')} /></div>
              <div><label className="label">Last name *</label><input className="input" required value={form.last_name} onChange={f('last_name')} /></div>
            </div>
            <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={f('email')} /></div>
            <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={f('phone')} /></div>
            <div><label className="label">Title</label><input className="input" value={form.title} onChange={f('title')} /></div>
            <div>
              <label className="label">Company</label>
              <select className="input" value={form.company_id} onChange={f('company_id')}>
                <option value="">None</option>
                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <button className="btn-primary w-full mt-2" type="submit" disabled={isPending}>
              {isPending ? 'Saving…' : 'Add contact'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}
