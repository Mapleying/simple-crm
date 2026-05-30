import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { getDeals, createDeal, updateDealStage } from '../../api/deals.js';
import { getContacts } from '../../api/contacts.js';
import { getCompanies } from '../../api/companies.js';
import PageHeader from '../../components/PageHeader.jsx';
import StageBadge from '../../components/StageBadge.jsx';
import Modal from '../../components/Modal.jsx';

const STAGES = ['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'];

const STAGE_COLORS = {
  LEAD: 'border-gray-300',
  QUALIFIED: 'border-blue-300',
  PROPOSAL: 'border-yellow-300',
  NEGOTIATION: 'border-orange-300',
  WON: 'border-green-400',
  LOST: 'border-red-300',
};

function DealCard({ deal, isDragging }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: deal.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}
      className="bg-white border border-gray-200 rounded-md p-3 cursor-grab active:cursor-grabbing shadow-sm hover:shadow-md transition-shadow">
      <Link to={`/deals/${deal.id}`} onClick={e => e.stopPropagation()} className="text-sm font-medium hover:text-blue-600 block">
        {deal.title}
      </Link>
      {deal.value && <p className="text-xs text-gray-500 mt-1">${Number(deal.value).toLocaleString()}</p>}
      {deal.contact && <p className="text-xs text-gray-400 mt-1">{deal.contact.firstName} {deal.contact.lastName}</p>}
      {deal.company && <p className="text-xs text-gray-400">{deal.company.name}</p>}
    </div>
  );
}

function Column({ stage, deals, activeId }) {
  const value = deals.reduce((s, d) => s + (Number(d.value) || 0), 0);

  return (
    <div className={`flex flex-col w-56 shrink-0 rounded-lg border-t-4 bg-gray-50 ${STAGE_COLORS[stage]}`}>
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
  );
}

function DealForm({ onSubmit, loading }) {
  const [form, setForm] = useState({ title: '', value: '', stage: 'LEAD', contactId: '', companyId: '', expectedCloseDate: '' });
  const { data: contacts } = useQuery({ queryKey: ['contacts', { limit: 100 }], queryFn: () => getContacts({ limit: 100 }) });
  const { data: companies } = useQuery({ queryKey: ['companies', { limit: 100 }], queryFn: () => getCompanies({ limit: 100 }) });
  const f = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit({ ...form, value: form.value ? Number(form.value) : undefined }); }} className="space-y-3">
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
          {contacts?.items?.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Company</label>
        <select className="input" value={form.companyId} onChange={f('companyId')}>
          <option value="">None</option>
          {companies?.items?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div><label className="label">Expected close date</label><input className="input" type="date" value={form.expectedCloseDate} onChange={f('expectedCloseDate')} /></div>
      <button className="btn-primary w-full mt-2" disabled={loading}>{loading ? 'Saving…' : 'Add deal'}</button>
    </form>
  );
}

export default function Pipeline() {
  const qc = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [activeDeal, setActiveDeal] = useState(null);

  const { data } = useQuery({ queryKey: ['deals', {}], queryFn: () => getDeals({ limit: 200 }) });
  const deals = data?.items ?? [];

  const createMutation = useMutation({
    mutationFn: createDeal,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['deals'] }); setShowModal(false); },
  });

  const stageMutation = useMutation({
    mutationFn: ({ id, stage }) => updateDealStage(id, stage),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['deals'] }),
  });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  function handleDragStart({ active }) {
    setActiveId(active.id);
    setActiveDeal(deals.find(d => d.id === active.id));
  }

  function handleDragEnd({ active, over }) {
    setActiveId(null);
    setActiveDeal(null);
    if (!over || active.id === over.id) return;

    const deal = deals.find(d => d.id === active.id);
    const targetDeal = deals.find(d => d.id === over.id);
    const targetStage = STAGES.find(s => s === over.id) || targetDeal?.stage;

    if (targetStage && targetStage !== deal.stage) {
      stageMutation.mutate({ id: deal.id, stage: targetStage });
    }
  }

  const byStage = STAGES.reduce((acc, s) => {
    acc[s] = deals.filter(d => d.stage === s);
    return acc;
  }, {});

  return (
    <div className="flex flex-col h-full">
      <PageHeader
        title="Pipeline"
        action={<button className="btn-primary" onClick={() => setShowModal(true)}>+ Add deal</button>}
      />
      <div className="flex-1 overflow-x-auto p-6">
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="flex gap-4 h-full">
            {STAGES.map(stage => (
              <Column key={stage} stage={stage} deals={byStage[stage]} activeId={activeId} />
            ))}
          </div>
          <DragOverlay>
            {activeDeal && (
              <div className="bg-white border border-blue-400 rounded-md p-3 shadow-lg w-56">
                <p className="text-sm font-medium">{activeDeal.title}</p>
                {activeDeal.value && <p className="text-xs text-gray-500 mt-1">${Number(activeDeal.value).toLocaleString()}</p>}
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>
      {showModal && (
        <Modal title="Add Deal" onClose={() => setShowModal(false)}>
          <DealForm onSubmit={createMutation.mutate} loading={createMutation.isPending} />
        </Modal>
      )}
    </div>
  );
}
