import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import PageHeader from '@/components/PageHeader'
import StageBadge from '@/components/StageBadge'
import type { Stage } from '@/lib/types'

export default async function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: company } = await supabase
    .from('companies')
    .select(`
      *,
      owner:profiles(id, name),
      contacts(id, first_name, last_name, email, title),
      deals(id, title, stage, value)
    `)
    .eq('id', id)
    .single()

  if (!company) notFound()

  return (
    <div>
      <PageHeader title={company.name} />
      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <div className="card p-4 space-y-3">
            {[
              { label: 'Website', value: company.website ? <a href={company.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">{company.website}</a> : null },
              { label: 'Industry', value: company.industry },
              { label: 'Phone', value: company.phone },
              { label: 'Address', value: company.address },
              { label: 'Owner', value: (company as any).owner?.name },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-xs text-gray-400">{label}</p>
                <div className="text-sm text-gray-800">{value || '—'}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="card">
            <div className="px-4 py-3 border-b font-semibold text-sm">
              Contacts ({(company as any).contacts?.length ?? 0})
            </div>
            {(company as any).contacts?.length === 0
              ? <p className="px-4 py-4 text-sm text-gray-400">No contacts.</p>
              : <ul className="divide-y">
                  {(company as any).contacts.map((c: any) => (
                    <li key={c.id} className="px-4 py-2 flex items-center justify-between">
                      <Link href={`/contacts/${c.id}`} className="text-sm hover:text-blue-600 font-medium">
                        {c.first_name} {c.last_name}
                      </Link>
                      <span className="text-xs text-gray-400">{c.title || c.email || ''}</span>
                    </li>
                  ))}
                </ul>
            }
          </div>

          <div className="card">
            <div className="px-4 py-3 border-b font-semibold text-sm">
              Deals ({(company as any).deals?.length ?? 0})
            </div>
            {(company as any).deals?.length === 0
              ? <p className="px-4 py-4 text-sm text-gray-400">No deals.</p>
              : <ul className="divide-y">
                  {(company as any).deals.map((d: any) => (
                    <li key={d.id} className="px-4 py-2 flex items-center justify-between">
                      <Link href={`/deals/${d.id}`} className="text-sm hover:text-blue-600 font-medium">{d.title}</Link>
                      <div className="flex items-center gap-2">
                        {d.value && <span className="text-xs text-gray-500">${Number(d.value).toLocaleString()}</span>}
                        <StageBadge stage={d.stage as Stage} />
                      </div>
                    </li>
                  ))}
                </ul>
            }
          </div>
        </div>
      </div>
    </div>
  )
}
