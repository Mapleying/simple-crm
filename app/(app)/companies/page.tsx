import { createClient } from '@/lib/supabase/server'
import PageHeader from '@/components/PageHeader'
import CompaniesClient from '@/components/companies/CompaniesClient'

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>
}) {
  const { q, page = '1' } = await searchParams
  const pageNum = Math.max(1, parseInt(page))
  const limit = 20
  const from = (pageNum - 1) * limit
  const to = from + limit - 1

  const supabase = await createClient()

  let query = supabase
    .from('companies')
    .select('id, name, industry, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (q) query = query.ilike('name', `%${q}%`)

  const { data: companies, count } = await query

  const ids = companies?.map(c => c.id) ?? []
  const [{ data: contactCounts }, { data: dealCounts }] = await Promise.all([
    ids.length
      ? supabase.from('contacts').select('company_id').in('company_id', ids)
      : Promise.resolve({ data: [] }),
    ids.length
      ? supabase.from('deals').select('company_id').in('company_id', ids)
      : Promise.resolve({ data: [] }),
  ])

  const ccMap = (contactCounts ?? []).reduce((m: Record<string, number>, r: any) => {
    m[r.company_id] = (m[r.company_id] ?? 0) + 1; return m
  }, {})
  const dcMap = (dealCounts ?? []).reduce((m: Record<string, number>, r: any) => {
    m[r.company_id] = (m[r.company_id] ?? 0) + 1; return m
  }, {})

  const enriched = (companies ?? []).map(c => ({
    ...c,
    contactCount: ccMap[c.id] ?? 0,
    dealCount: dcMap[c.id] ?? 0,
  }))

  return (
    <div>
      <PageHeader title="Companies" />
      <CompaniesClient
        companies={enriched}
        total={count ?? 0}
        page={pageNum}
        limit={limit}
        q={q ?? ''}
      />
    </div>
  )
}
