import { createClient } from '@/lib/supabase/server'
import PageHeader from '@/components/PageHeader'
import PipelineClient from '@/components/deals/PipelineClient'

export default async function DealsPage() {
  const supabase = await createClient()

  const [{ data: deals }, { data: contacts }, { data: companies }] = await Promise.all([
    supabase
      .from('deals')
      .select('id, title, value, stage, contact_id, company_id, contact:contacts(id, first_name, last_name), company:companies(id, name)')
      .order('updated_at', { ascending: false })
      .limit(500),
    supabase.from('contacts').select('id, first_name, last_name').order('first_name').limit(200),
    supabase.from('companies').select('id, name').order('name').limit(200),
  ])

  return (
    <div className="flex flex-col h-full">
      <PageHeader title="Pipeline" />
      <PipelineClient
        initialDeals={(deals as any[]) ?? []}
        contacts={(contacts as any[]) ?? []}
        companies={(companies as any[]) ?? []}
      />
    </div>
  )
}
