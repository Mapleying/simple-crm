'use client'

import { useState, useOptimistic, useTransition } from 'react'
import Link from 'next/link'
import {
  DndContext, DragOverlay, PointerSensor, useSensor, useSensors,
  closestCorners, type DragEndEvent, type DragStartEvent,
} from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import Modal from '@/components/Modal'
import StageBadge from '@/components/StageBadge'
import { createDeal, updateDealStage } from '@/app/actions/deals'
import { STAGES, type Stage } from '@/lib/types'

const STAGE_BORDER: Record<Stage, string> = {
  LEAD:        'border-gray-300',
  QUALIFIED:   'border-blue-300',
  PROPOSAL:    'border-yellow-300',
  NEGOTIATION: 'border-orange-300',
  WON:         'border-green-400',
  LOST:        'border-red-300',
}

function DealCard({ deal, isDragging }: { deal: any; isDragging: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: deal.id })
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }}
      {...attributes} {...listeners}
      className="bg-white border border-gray-200 rounded-md p-3 cursor-grab active:cursor-grabbing shadow-sm hover:shadow-md transition-shadow"
    >
      <Link href={`/deals/${deal.id}`} onClick={e => e.stopPropagation()} className="text-sm font-medium hover:text-blue-600 block">
        {deal.title}
      </Link>
      {deal.value && <p className="text-xs text-gray-500 mt-1">${Number(deal.value).toLocaleString()}</p>}
      {deal.contact && <p className="text-xs text-gray-400 mt-1">{deal.contact.first_name} {deal.contact.last_name}</p>}
      {deal.company && <p className="text-xs text-gray-400">{deal.company.name}</p>}
    </div>
  )
}

function Column({ stage, deals, activeId }: { stage: Stage; deals: any[]; activeId: string | null }) {
  const value = deals.reduce((s, d) => s + (Number(d.value) || 0), 0)
  return (
    <div className={`flex flex-col w-56 shrink-0 rounded-lg border-t-4 bg-gray-50 ${STAGE_BORDER[stage]}`}>
      <div className="px-3 py-2 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">{stage}</span>
          <span className="text-xs text-gray-400">{deals.length}</span>
        </div>
        {value > 0 && <p className="text-xs text-gray-400 mt-0.5">${value.toLocaleString()}</p>}
      </div>
      <SortableContext items={deals.map(d => d.id)} strategy={verticalListSortingStrategy}>
        <div className="flex-1 p-2 space-y-2 min-h-16">
          {deals.map(d => <DealCard key={d.id} deal={d} isDragging={d.id === activeId} />)}
        </div>
      </SortableContext>
    </div>
  )
}

const EMPTY_FORM = { title: '', value: '', stage: 'LEAD' as Stage, contactId: '', companyId: '', expectedCloseDate: '' }

interface Props {
  initialDeals: any[]
  contacts: any[]
  companies: any[]
}

export default function PipelineClient({ initialDeals, contacts, companies }: Props) {
  const [isPending, startTransition] = useTransition()
  const [showModal, setShowModal] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const f = (k: keyof typeof EMPTY_FORM) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }))

  const [optimisticDeals, updateOptimistic] = useOptimistic(
    initialDeals,
    (state: any[], { id, stage }: { id: string; stage: Stage }) =>
      state.map(d => d.id === id ? { ...d, stage } : d)
  )

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))
  const activeDeal = optimisticDeals.find(d => d.id === activeId)

  function handleDragStart({ active }: DragStartEvent) {
    setActiveId(active.id as string)
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null)
    if (!over || active.id === over.id) return

    const deal = optimisticDeals.find(d => d.id === active.id)
    const targetDeal = optimisticDeals.find(d => d.id === over.id)
    const targetStage = (STAGES.find(s => s === over.id) || targetDeal?.stage) as Stage | undefined

    if (targetStage && deal && targetStage !== deal.stage) {
      startTransition(async () => {
        updateOptimistic({ id: deal.id, stage: targetStage })
        await updateDealStage(deal.id, targetStage)
      })
    }
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      await createDeal({
        title: form.title,
        value: form.value ? Number(form.value) : undefined,
        stage: form.stage,
        contact_id: form.contactId || undefined,
        company_id: form.companyId || undefined,
        expected_close_date: form.expectedCloseDate || undefined,
      })
      setShowModal(false)
      setForm(EMPTY_FORM)
    })
  }

  const byStage = STAGES.reduce((acc, s) => {
    acc[s] = optimisticDeals.filter(d => d.stage === s)
    return acc
  }, {} as Record<Stage, any[]>)

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="flex justify-end px-6 py-3 border-b bg-white">
        <button className="btn-primary" onClick={() => setShowModal(true)}>+ Add deal</button>
      </div>
      <div className="flex-1 overflow-x-auto p-6">
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="flex gap-4 h-full">
            {STAGES.map(stage => (
              <Column key={stage} stage={stage} deals={byStage[stage] ?? []} activeId={activeId} />
            ))}
          </div>
          <DragOverlay>
            {activeDeal && (
              <div className="bg-white border border-blue-400 rounded-md p-3 shadow-lg w-56 opacity-90">
                <p className="text-sm font-medium">{activeDeal.title}</p>
                {activeDeal.value && <p className="text-xs text-gray-500 mt-1">${Number(activeDeal.value).toLocaleString()}</p>}
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>

      {showModal && (
        <Modal title="Add Deal" onClose={() => setShowModal(false)}>
          <form onSubmit={handleCreate} className="space-y-3">
            <div><label className="label">Title *</label><input className="input" required value={form.title} onChange={f('title')} /></div>
            <div><label className="label">Value ($)</label><input className="input" type="number" min="0" value={form.value} onChange={f('value')} /></div>
            <div>
              <label className="label">Stage</label>
              <select className="input" value={form.stage} onChange={f('stage')}>
                {STAGES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Contact</label>
              <select className="input" value={form.contactId} onChange={f('contactId')}>
                <option value="">None</option>
                {contacts.map(c => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Company</label>
              <select className="input" value={form.companyId} onChange={f('companyId')}>
                <option value="">None</option>
                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div><label className="label">Expected close date</label><input className="input" type="date" value={form.expectedCloseDate} onChange={f('expectedCloseDate')} /></div>
            <button className="btn-primary w-full mt-2" type="submit" disabled={isPending}>{isPending ? 'Saving…' : 'Add deal'}</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
