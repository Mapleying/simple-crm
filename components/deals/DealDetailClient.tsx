'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Modal from '@/components/Modal'
import StageBadge from '@/components/StageBadge'
import ActivityTypeBadge from '@/components/ActivityTypeBadge'
import PageHeader from '@/components/PageHeader'
import { updateDealStage, deleteDeal } from '@/app/actions/deals'
import { createActivity } from '@/app/actions/activities'
import { STAGES, type Stage, type ActivityType } from '@/lib/types'

export default function DealDetailClient({ deal }: { deal: any }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [showActivity, setShowActivity] = useState(false)
  const [actForm, setActForm] = useState({ type: 'NOTE' as ActivityType, subject: '', body: '' })

  function handleStage(stage: Stage) {
    startTransition(() => updateDealStage(deal.id, stage))
  }

  function handleDelete() {
    if (!confirm('Delete deal?')) return
    startTransition(async () => {
      await deleteDeal(deal.id)
      router.push('/deals')
    })
  }

  function handleLogActivity(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      await createActivity({ ...actForm, deal_id: deal.id })
      setShowActivity(false)
      setActForm({ type: 'NOTE', subject: '', body: '' })
    })
  }

  return (
    <div>
      <PageHeader
        title={deal.title}
        action={
          <button className="btn-danger" onClick={handleDelete} disabled={isPending}>Delete</button>
        }
      />
      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <div className="card p-4 space-y-3">
            <InfoRow label="Value" value={deal.value ? `$${Number(deal.value).toLocaleString()}` : null} />
            <InfoRow label="Stage" value={<StageBadge stage={deal.stage as Stage} />} />
            <InfoRow label="Expected close" value={deal.expected_close_date ? new Date(deal.expected_close_date).toLocaleDateString() : null} />
            <InfoRow label="Contact" value={deal.contact
              ? <Link href={`/contacts/${deal.contact.id}`} className="text-blue-600 hover:underline">{deal.contact.first_name} {deal.contact.last_name}</Link>
              : null} />
            <InfoRow label="Company" value={deal.company
              ? <Link href={`/companies/${deal.company.id}`} className="text-blue-600 hover:underline">{deal.company.name}</Link>
              : null} />
            <InfoRow label="Owner" value={deal.owner?.name} />
          </div>

          <div className="card p-4">
            <p className="text-xs font-medium text-gray-500 mb-2">Move stage</p>
            <div className="flex flex-wrap gap-1">
              {STAGES.map(s => (
                <button
                  key={s}
                  onClick={() => handleStage(s)}
                  disabled={s === deal.stage || isPending}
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
            {!deal.activities?.length
              ? <p className="px-4 py-4 text-sm text-gray-400">No activities yet.</p>
              : <ul className="divide-y">
                  {deal.activities.map((a: any) => (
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
