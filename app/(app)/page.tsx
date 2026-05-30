import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import PageHeader from '@/components/PageHeader'
import StageBadge from '@/components/StageBadge'
import ActivityTypeBadge from '@/components/ActivityTypeBadge'
import type { Stage, ActivityType } from '@/lib/types'

export default async function DashboardPage() {
  const supabase = await createClient()

  const [
    { count: contactCount },
    { count: companyCount },
    { data: deals },
    { data: activities },
  ] = await Promise.all([
    supabase.from('contacts').select('*', { count: 'exact', head: true }),
    supabase.from('companies').select('*', { count: 'exact', head: true }),
    supabase.from('deals')
      .select('id, title, value, stage, contact_id, company_id, updated_at')
      .order('updated_at', { ascending: false })
      .limit(100),
    supabase.from('activities')
      .select('id, type, subject, activity_date, user:profiles(id, name), contact:contacts(id, first_name, last_name), deal:deals(id, title)')
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  const openDeals = deals?.filter(d => !['WON', 'LOST'].includes(d.stage)) ?? []
  const pipelineValue = openDeals.reduce((sum, d) => sum + (Number(d.value) || 0), 0)

  return (
    <div>
      <PageHeader title="Dashboard" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Contacts', value: contactCount ?? 0, href: '/contacts' },
            { label: 'Companies', value: companyCount ?? 0, href: '/companies' },
            { label: 'Open Deals', value: openDeals.length, href: '/deals' },
            { label: 'Pipeline Value', value: `$${pipelineValue.toLocaleString()}`, href: '/deals' },
          ].map(({ label, value, href }) => (
            <Link key={label} href={href} className="card p-6 hover:shadow-md transition-shadow">
              <p className="text-sm text-gray-500">{label}</p>
              <p className="text-3xl font-bold mt-1">{value}</p>
            </Link>
          ))}
        </div>

        <div className="card">
          <div className="px-6 py-4 border-b font-semibold">Recent Activities</div>
          {!activities?.length
            ? <p className="px-6 py-4 text-sm text-gray-400">No activities yet.</p>
            : <ul className="divide-y">
                {activities.map((a: any) => (
                  <li key={a.id} className="px-6 py-3 flex items-start gap-3">
                    <ActivityTypeBadge type={a.type as ActivityType} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{a.subject}</p>
                      <p className="text-xs text-gray-400">
                        {a.user?.name}
                        {a.activity_date && <> · {new Date(a.activity_date).toLocaleDateString()}</>}
                        {a.deal && <> · <Link href={`/deals/${a.deal.id}`} className="text-blue-600 hover:underline">{a.deal.title}</Link></>}
                        {a.contact && <> · <Link href={`/contacts/${a.contact.id}`} className="text-blue-600 hover:underline">{a.contact.first_name} {a.contact.last_name}</Link></>}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
          }
        </div>

        {(deals?.length ?? 0) > 0 && (
          <div className="card">
            <div className="px-6 py-4 border-b font-semibold">Recent Deals</div>
            <ul className="divide-y">
              {deals!.slice(0, 5).map((d) => (
                <li key={d.id} className="px-6 py-3 flex items-center justify-between">
                  <Link href={`/deals/${d.id}`} className="text-sm font-medium hover:text-blue-600">{d.title}</Link>
                  <div className="flex items-center gap-3">
                    {d.value && <span className="text-sm text-gray-500">${Number(d.value).toLocaleString()}</span>}
                    <StageBadge stage={d.stage as Stage} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
