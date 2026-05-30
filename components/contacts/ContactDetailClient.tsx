'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Modal from '@/components/Modal'
import StageBadge from '@/components/StageBadge'
import ActivityTypeBadge from '@/components/ActivityTypeBadge'
import PageHeader from '@/components/PageHeader'
import { updateContact, deleteContact } from '@/app/actions/contacts'
import { createActivity } from '@/app/actions/activities'
import type { Stage, ActivityType } from '@/lib/types'

export default function ContactDetailClient({ contact, companies }: { contact: any; companies: any[] }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [editMode, setEditMode] = useState(false)
  const [showActivity, setShowActivity] = useState(false)
  const [form, setForm] = useState({
    first_name: contact.first_name,
    last_name: contact.last_name,
    email: contact.email ?? '',
    phone: contact.phone ?? '',
    title: contact.title ?? '',
    company_id: contact.company_id ?? '',
  })
  const [actForm, setActForm] = useState({ type: 'NOTE' as ActivityType, subject: '', body: '' })
  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }))

  function handleSave() {
    startTransition(async () => {
      await updateContact(contact.id, form)
      setEditMode(false)
    })
  }

  function handleDelete() {
    if (!confirm('Delete this contact?')) return
    startTransition(async () => {
      await deleteContact(contact.id)
      router.push('/contacts')
    })
  }

  function handleLogActivity(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      await createActivity({ ...actForm, contact_id: contact.id })
      setShowActivity(false)
      setActForm({ type: 'NOTE', subject: '', body: '' })
    })
  }

  return (
    <div>
      <PageHeader
        title={`${contact.first_name} ${contact.last_name}`}
        action={
          <div className="flex gap-2">
            {editMode ? (
              <>
                <button className="btn-secondary" onClick={() => setEditMode(false)}>Cancel</button>
                <button className="btn-primary" onClick={handleSave} disabled={isPending}>Save</button>
              </>
            ) : (
              <>
                <button className="btn-secondary" onClick={() => setEditMode(true)}>Edit</button>
                <button className="btn-danger" onClick={handleDelete} disabled={isPending}>Delete</button>
              </>
            )}
          </div>
        }
      />
      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <div className="card p-4 space-y-3">
            {editMode ? (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div><label className="label">First name</label><input className="input" value={form.first_name} onChange={f('first_name')} /></div>
                  <div><label className="label">Last name</label><input className="input" value={form.last_name} onChange={f('last_name')} /></div>
                </div>
                <div><label className="label">Email</label><input className="input" value={form.email} onChange={f('email')} /></div>
                <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={f('phone')} /></div>
                <div><label className="label">Title</label><input className="input" value={form.title} onChange={f('title')} /></div>
                <div>
                  <label className="label">Company</label>
                  <select className="input" value={form.company_id} onChange={f('company_id')}>
                    <option value="">None</option>
                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </>
            ) : (
              <>
                <InfoRow label="Email" value={contact.email} />
                <InfoRow label="Phone" value={contact.phone} />
                <InfoRow label="Title" value={contact.title} />
                <InfoRow label="Company" value={contact.company
                  ? <Link href={`/companies/${contact.company.id}`} className="text-blue-600 hover:underline">{contact.company.name}</Link>
                  : null} />
                <InfoRow label="Owner" value={contact.owner?.name} />
              </>
            )}
          </div>

          {contact.deals?.length > 0 && (
            <div className="card">
              <div className="px-4 py-3 border-b text-sm font-semibold">Deals</div>
              <ul className="divide-y">
                {contact.deals.map((d: any) => (
                  <li key={d.id} className="px-4 py-2 flex items-center justify-between">
                    <Link href={`/deals/${d.id}`} className="text-sm hover:text-blue-600">{d.title}</Link>
                    <StageBadge stage={d.stage as Stage} />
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
            {!contact.activities?.length
              ? <p className="px-4 py-4 text-sm text-gray-400">No activities yet.</p>
              : <ul className="divide-y">
                  {contact.activities.map((a: any) => (
                    <li key={a.id} className="px-4 py-3 flex gap-3">
                      <ActivityTypeBadge type={a.type as ActivityType} />
                      <div>
                        <p className="text-sm font-medium">{a.subject}</p>
                        {a.body && <p className="text-xs text-gray-500 mt-0.5">{a.body}</p>}
                        <p className="text-xs text-gray-400 mt-0.5">
                          {a.user?.name}{a.activity_date && <> · {new Date(a.activity_date).toLocaleDateString()}</>}
                        </p>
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
          <form onSubmit={handleLogActivity} className="space-y-3">
            <div>
              <label className="label">Type</label>
              <select className="input" value={actForm.type} onChange={e => setActForm(p => ({ ...p, type: e.target.value as ActivityType }))}>
                {['NOTE', 'CALL', 'EMAIL', 'MEETING'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div><label className="label">Subject *</label><input className="input" required value={actForm.subject} onChange={e => setActForm(p => ({ ...p, subject: e.target.value }))} /></div>
            <div><label className="label">Notes</label><textarea className="input" rows={3} value={actForm.body} onChange={e => setActForm(p => ({ ...p, body: e.target.value }))} /></div>
            <button className="btn-primary w-full" type="submit" disabled={isPending}>{isPending ? 'Saving…' : 'Log activity'}</button>
          </form>
        </Modal>
      )}
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value?: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <div className="text-sm text-gray-800">{value || '—'}</div>
    </div>
  )
}
