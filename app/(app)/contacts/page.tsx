import { createClient } from '@/lib/supabase/server'
import PageHeader from '@/components/PageHeader'
import ContactsClient from '@/components/contacts/ContactsClient'

export default async function ContactsPage({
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
    .from('contacts')
    .select('id, first_name, last_name, email, title, company:companies(id, name)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (q) query = query.or(`first_name.ilike.%${q}%,last_name.ilike.%${q}%,email.ilike.%${q}%`)

  const [{ data: contacts, count }, { data: companies }] = await Promise.all([
    query,
    supabase.from('companies').select('id, name').order('name').limit(200),
  ])

  return (
    <div>
      <PageHeader title="Contacts" />
      <ContactsClient
        contacts={(contacts as any[]) ?? []}
        companies={(companies as any[]) ?? []}
        total={count ?? 0}
        page={pageNum}
        limit={limit}
        q={q ?? ''}
      />
    </div>
  )
}
