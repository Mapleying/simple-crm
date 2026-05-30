import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DealDetailClient from '@/components/deals/DealDetailClient'

export default async function DealDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: deal } = await supabase
    .from('deals')
    .select(`
      *,
      contact:contacts(id, first_name, last_name),
      company:companies(id, name),
      owner:profiles(id, name),
      activities(
        id, type, subject, body, activity_date,
        user:profiles(id, name)
      )
    `)
    .eq('id', id)
    .order('activity_date', { referencedTable: 'activities', ascending: false })
    .single()

  if (!deal) notFound()

  return <DealDetailClient deal={deal as any} />
}
