import { createClient } from '@/lib/supabase/server'
import { StatCard, Card } from '@/components/ui/index'
import { formatPence } from '@/lib/utils'
import { Users, Trophy, Heart, Award } from 'lucide-react'

export default async function AdminPage() {
  const supabase = await createClient()

  const [
    { count: totalUsers },
    { count: activeSubscribers },
    { data: draws },
    { data: contributions },
    { data: recentUsers },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('subscriptions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('draws').select('total_pool_pence, jackpot_pool_pence').eq('status', 'published'),
    supabase.from('charity_contributions').select('amount_pence'),
    supabase.from('profiles').select('id, full_name, email, created_at, role').order('created_at', { ascending: false }).limit(5),
  ])

  const totalPrizePool = draws?.reduce((sum, d) => sum + (d.total_pool_pence ?? 0), 0) ?? 0
  const totalCharity = contributions?.reduce((sum, c) => sum + (c.amount_pence ?? 0), 0) ?? 0

  return (
    <div className="space-y-8 pt-16 lg:pt-0">
      <div>
        <h1 className="text-2xl font-bold text-white">Admin Overview</h1>
        <p className="text-gray-500 text-sm mt-1">Platform health at a glance</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={totalUsers ?? 0} icon={<Users size={20} />} color="purple" />
        <StatCard label="Active Subscribers" value={activeSubscribers ?? 0} sub="paying members" icon={<Trophy size={20} />} color="cyan" />
        <StatCard label="Total Prize Pool" value={formatPence(totalPrizePool)} sub="all draws" icon={<Award size={20} />} color="amber" />
        <StatCard label="Charity Raised" value={formatPence(totalCharity)} sub="all time" icon={<Heart size={20} />} color="emerald" />
      </div>

      {/* Recent users */}
      <Card>
        <h2 className="font-semibold text-white mb-4">Recent Signups</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1e1e2e]">
                <th className="text-left py-2 text-gray-500 font-medium">Name</th>
                <th className="text-left py-2 text-gray-500 font-medium">Email</th>
                <th className="text-left py-2 text-gray-500 font-medium">Role</th>
                <th className="text-left py-2 text-gray-500 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {recentUsers?.map(u => (
                <tr key={u.id} className="border-b border-[#1e1e2e] last:border-0">
                  <td className="py-3 text-white">{u.full_name || '—'}</td>
                  <td className="py-3 text-gray-400">{u.email}</td>
                  <td className="py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${u.role === 'admin' ? 'bg-amber-900/40 text-amber-400' : 'bg-purple-900/40 text-purple-400'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 text-gray-500">{new Date(u.created_at).toLocaleDateString('en-GB')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
