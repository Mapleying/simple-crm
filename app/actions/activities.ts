'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { ActivityType } from '@/lib/types'

export async function createActivity(data: {
  type: ActivityType; subject: string; body?: string
  contact_id?: string; deal_id?: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { error } = await supabase.from('activities').insert({
    type: data.type,
    subject: data.subject,
    body: data.body || null,
    contact_id: data.contact_id || null,
    deal_id: data.deal_id || null,
    user_id: user.id,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/activities')
  if (data.contact_id) revalidatePath(`/contacts/${data.contact_id}`)
  if (data.deal_id) revalidatePath(`/deals/${data.deal_id}`)
}

export async function deleteActivity(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('activities').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/activities')
}
