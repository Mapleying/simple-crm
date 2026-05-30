'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import Modal from '@/components/Modal'
import ActivityTypeBadge from '@/components/ActivityTypeBadge'
import { createActivity, deleteActivity } from '@/app/actions/activities'
import { ACTIVITY_TYPES, type ActivityType } from '@/lib/types'

interface Props {
  activities: any[]
  contacts: any[]
  deals: any[]
  total: number
  page: number
  limit: number
  typeFilter?: ActivityType
}

const EMPTY = { type: 'NOTE' as ActivityType, subject: '', body: '', contact_id: '', deal_id: '' }

export default function ActivitiesClient({ activities, contacts, deals, total, page, limit, typeFilter }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [showModal, setShowModal] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [form, setForm] = useState(EMPTY)

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value); else params.delete(key)
    if (key !== 'page') params.set('page', '1')
    router.push(`?${params.toString()}`)
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      await createActivity({
        type: form.type,
        subject: form.subject,
        body: form.body || undefined,
        contact_id: form.contact_id || undefined,
        deal_id: form.deal_id || undefined,
      })
      setShowModal(false)
      setForm(EMPTY)
    })
  }

  function handleDelete(id: string) {
    if (!confirm('Delete activity?')) return
    startTransition(() => deleteActivity(id))
  }

  const totalPages = Math.ceil(total / limit) || 1

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2">
          {(['', ...ACTIVITY_TYPES] as const).map(t => (
            <button
              key={t}
              onClick={() => updateParam('type', t)}
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${(typeFilter ?? '') === t ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 hover:border-blue-400'}`}
            >
              {t || 'All'}
            </button>
          ))}
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>+ Log activity</button>
      </div>

      <div className="card">
        {activities.length === 0 && (
          <p className="px-4 py-6 text-center text-gray-400">No activities found.</p>
        )}
        <ul className="divide-y">
          {activities.map(a => (
            <li key={a.id} className="px-4 py-3 flex items-start gap-3">
              <ActivityTypeBadge type={a.type as ActivityType} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{a.subject}</p>
                {a.body && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{a.body}</p>}
                <p className="text-xs text-gray-400 mt-0.5 flex flex-wrap gap-2">
                  <span>{a.user?.name}{a.activity_date && <> · {new Date(a.activity_date).toLocaleDateString()}</>}</span>
                  {a.contact && <Link href={`/contacts/${a.contact.id}`} className="text-blue-600 hover:underline">{a.contact.first_name} {a.contact.last_name}</Link>}
                  {a.deal && <Link href={`/deals/${a.deal.id}`} className="text-blue-600 hover:underline">{a.deal.title}</Link>}
                </p>
              </div>
              <button onClick={() => handleDelete(a.id)} className="text-red-400 hover:text-red-600 text-xs shrink-0">Delete</button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 flex items-center gap-3 text-sm text-gray-500">
        <button className="btn-secondary px-3 py-1" disabled={page === 1} onClick={() => updateParam('page', String(page - 1))}>Prev</button>
        <span>Page {page} of {totalPages}</span>
        <button className="btn-secondary px-3 py-1" disabled={page >= totalPages} onClick={() => updateParam('page', String(page + 1))}>Next</button>
      </div>

      {showModal && (
        <Modal title="Log Activity" onClose={() => setShowModal(false)}>
          <form onSubmit={handleCreate} className="space-y-3">
            <div>
              <label className="label">Type</label>
              <select className="input" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value as ActivityType }))}>
                {ACTIVITY_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div><label className="label">Subject *</label><input className="input" required value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} /></div>
            <div><label className="label">Notes</label><textarea className="input" rows={3} value={form.body} onChange={e => setForm(p => ({ ...p, body: e.target.value }))} /></div>
            <div>
              <label className="label">Contact</label>
              <select className="input" value={form.contact_id} onChange={e => setForm(p => ({ ...p, contact_id: e.target.value }))}>
                <option value="">None</option>
                {contacts.map(c => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Deal</label>
              <select className="input" value={form.deal_id} onChange={e => setForm(p => ({ ...p, deal_id: e.target.value }))}>
                <option value="">None</option>
                {deals.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}
              </select>
            </div>
            <button className="btn-primary w-full mt-2" type="submit" disabled={isPending}>{isPending ? 'Saving…' : 'Log activity'}</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
