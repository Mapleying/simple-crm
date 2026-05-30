'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function createContact(data: {
  first_name: string; last_name: string; email?: string
  phone?: string; title?: string; company_id?: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { error } = await supabase.from('contacts').insert({
    ...data,
    email: data.email || null,
    phone: data.phone || null,
    title: data.title || null,
    company_id: data.company_id || null,
    owner_id: user.id,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/contacts')
}

export async function updateContact(id: string, data: {
  first_name?: string; last_name?: string; email?: string
  phone?: string; title?: string; company_id?: string
}) {
  const supabase = await createClient()
  const { error } = await supabase.from('contacts').update({
    ...data,
    email: data.email || null,
    phone: data.phone || null,
    title: data.title || null,
    company_id: data.company_id || null,
  }).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/contacts')
  revalidatePath(`/contacts/${id}`)
}

export async function deleteContact(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('contacts').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/contacts')
}
