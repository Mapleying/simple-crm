'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const NAV = [
  { href: '/',            label: 'Dashboard' },
  { href: '/contacts',   label: 'Contacts'  },
  { href: '/companies',  label: 'Companies' },
  { href: '/deals',      label: 'Pipeline'  },
  { href: '/activities', label: 'Activities'},
]

export default function Sidebar({ userName }: { userName: string }) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="w-56 shrink-0 flex flex-col bg-gray-900 text-gray-100">
      <div className="px-4 py-5 border-b border-gray-700">
        <span className="font-bold text-lg tracking-tight">Simple CRM</span>
      </div>
      <nav className="flex-1 px-2 py-4 space-y-1">
        {NAV.map(({ href, label }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                active ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
            >
              {label}
            </Link>
          )
        })}
      </nav>
      <div className="px-4 py-4 border-t border-gray-700 text-xs text-gray-400 space-y-2">
        <p className="truncate">{userName}</p>
        <button onClick={handleLogout} className="text-gray-400 hover:text-white transition-colors">
          Sign out
        </button>
      </div>
    </aside>
  )
}
