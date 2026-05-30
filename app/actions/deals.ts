'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { Stage } from '@/lib/types'

export async function createDeal(data: {
  title: string; value?: number; stage?: Stage
  contact_id?: string; company_id?: string; expected_close_date?: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { error } = await supabase.from('deals').insert({
    title: data.title,
    value: data.value ?? null,
    stage: data.stage ?? 'LEAD',
    contact_id: data.contact_id || null,
    company_id: data.company_id || null,
    expected_close_date: data.expected_close_date || null,
    owner_id: user.id,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/deals')
}

export async function updateDealStage(id: string, stage: Stage) {
  const supabase = await createClient()
  const { error } = await supabase.from('deals').update({ stage }).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/deals')
  revalidatePath(`/deals/${id}`)
}

export async function deleteDeal(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('deals').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/deals')
}
