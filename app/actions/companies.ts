'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function createCompany(data: {
  name: string; website?: string; industry?: string; phone?: string; address?: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { error } = await supabase.from('companies').insert({
    ...data,
    website: data.website || null,
    industry: data.industry || null,
    phone: data.phone || null,
    address: data.address || null,
    owner_id: user.id,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/companies')
}

export async function updateCompany(id: string, data: {
  name?: string; website?: string; industry?: string; phone?: string; address?: string
}) {
  const supabase = await createClient()
  const { error } = await supabase.from('companies').update({
    ...data,
    website: data.website || null,
    industry: data.industry || null,
    phone: data.phone || null,
    address: data.address || null,
  }).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/companies')
  revalidatePath(`/companies/${id}`)
}

export async function deleteCompany(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('companies').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/companies')
}
