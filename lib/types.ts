export type Role = 'ADMIN' | 'MEMBER'
export type Stage = 'LEAD' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST'
export type ActivityType = 'CALL' | 'EMAIL' | 'MEETING' | 'NOTE'

export const STAGES: Stage[] = ['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST']
export const ACTIVITY_TYPES: ActivityType[] = ['CALL', 'EMAIL', 'MEETING', 'NOTE']

export interface Profile {
  id: string
  name: string
  role: Role
  created_at: string
}

export interface Company {
  id: string
  name: string
  website: string | null
  industry: string | null
  phone: string | null
  address: string | null
  owner_id: string
  created_at: string
  updated_at: string
}

export interface Contact {
  id: string
  first_name: string
  last_name: string
  email: string | null
  phone: string | null
  title: string | null
  company_id: string | null
  owner_id: string
  created_at: string
  updated_at: string
  company?: Pick<Company, 'id' | 'name'> | null
  owner?: Pick<Profile, 'id' | 'name'> | null
}

export interface Deal {
  id: string
  title: string
  value: number | null
  stage: Stage
  expected_close_date: string | null
  contact_id: string | null
  company_id: string | null
  owner_id: string
  created_at: string
  updated_at: string
  contact?: Pick<Contact, 'id' | 'first_name' | 'last_name'> | null
  company?: Pick<Company, 'id' | 'name'> | null
  owner?: Pick<Profile, 'id' | 'name'> | null
}

export interface Activity {
  id: string
  type: ActivityType
  subject: string
  body: string | null
  activity_date: string | null
  contact_id: string | null
  deal_id: string | null
  user_id: string
  created_at: string
  user?: Pick<Profile, 'id' | 'name'> | null
  contact?: Pick<Contact, 'id' | 'first_name' | 'last_name'> | null
  deal?: Pick<Deal, 'id' | 'title'> | null
}
