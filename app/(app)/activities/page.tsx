import { createClient } from '@/lib/supabase/server'
import PageHeader from '@/components/PageHeader'
import ActivitiesClient from '@/components/activities/ActivitiesClient'
import type { ActivityType } from '@/lib/types'

export default async function ActivitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; page?: string }>
}) {
  const { type, page = '1' } = await searchParams
  const pageNum = Math.max(1, parseInt(page))
  const limit = 20
  const from = (pageNum - 1) * limit
  const to = from + limit - 1

  const supabase = await createClient()

  let query = supabase
    .from('activities')
    .select(
      'id, type, subject, body, activity_date, user:profiles(id, name), contact:contacts(id, first_name, last_name), deal:deals(id, title)',
      { count: 'exact' }
    )
    .order('activity_date', { ascending: false })
    .range(from, to)

  if (type) query = query.eq('type', type)

  const [{ data: activities, count }, { data: contacts }, { data: deals }] = await Promise.all([
    query,
    supabase.from('contacts').select('id, first_name, last_name').order('first_name').limit(200),
    supabase.from('deals').select('id, title').order('title').limit(200),
  ])

  return (
    <div>
      <PageHeader title="Activities" />
      <ActivitiesClient
        activities={(activities as any[]) ?? []}
        contacts={(contacts as any[]) ?? []}
        deals={(deals as any[]) ?? []}
        total={count ?? 0}
        page={pageNum}
        limit={limit}
        typeFilter={type as ActivityType | undefined}
      />
    </div>
  )
}
