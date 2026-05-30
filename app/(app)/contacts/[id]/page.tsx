import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ContactDetailClient from '@/components/contacts/ContactDetailClient'

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: contact }, { data: companies }] = await Promise.all([
    supabase
      .from('contacts')
      .select(`
        *,
        company:companies(id, name),
        owner:profiles(id, name),
        deals(id, title, stage, value),
        activities(
          id, type, subject, body, activity_date,
          user:profiles(id, name)
        )
      `)
      .eq('id', id)
      .order('created_at', { referencedTable: 'activities', ascending: false })
      .single(),
    supabase.from('companies').select('id, name').order('name').limit(200),
  ])

  if (!contact) notFound()

  return (
    <ContactDetailClient
      contact={contact as any}
      companies={(companies as any[]) ?? []}
    />
  )
}
