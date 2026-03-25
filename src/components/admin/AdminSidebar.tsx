'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, Users, Trophy, Heart, Award, BarChart3, LogOut, Shield } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const navItems = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/draws', label: 'Draw Engine', icon: Trophy },
  { href: '/admin/charities', label: 'Charities', icon: Heart },
  { href: '/admin/winners', label: 'Winners', icon: Award },
  { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    toast.success('Signed out')
    router.push('/')
    router.refresh()
  }

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 bg-[#0d0d14] border-r border-[#1e1e2e] flex-col z-40">
      <div className="p-6 border-b border-[#1e1e2e]">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center">
            <span className="text-white font-black text-sm">P4</span>
          </div>
          <span className="font-bold text-white">Par4Good</span>
        </Link>
        <div className="flex items-center gap-1.5 mt-3">
          <Shield size={12} className="text-amber-400" />
          <span className="text-xs text-amber-400 font-medium">Admin Panel</span>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(item => {
          const active = pathname === item.href
          return (
            <Link key={item.href} href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                active
                  ? 'bg-amber-600/20 text-amber-300 border border-amber-800/40'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              )}>
              <item.icon size={18} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-[#1e1e2e]">
        <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-gray-500 hover:text-white transition-all mb-1">
          ← User Dashboard
        </Link>
        <button onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:text-red-400 hover:bg-red-900/10 transition-all w-full">
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
