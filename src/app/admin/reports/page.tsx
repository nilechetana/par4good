import { createClient } from '@/lib/supabase/server'
import { Card, StatCard } from '@/components/ui/index'
import { formatPence } from '@/lib/utils'
import { Users, Trophy, Heart, Award, TrendingUp } from 'lucide-react'

export default async function AdminReportsPage() {
  const supabase = await createClient()

  const [
    { count: totalUsers },
    { count: activeSubscribers },
    { count: totalDraws },
    { data: subscriptions },
    { data: contributions },
    { data: winners },
    { data: charityBreakdown },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('subscriptions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('draws').select('*', { count: 'exact', head: true }).eq('status', 'published'),
    supabase.from('subscriptions').select('plan, amount_pence').eq('status', 'active'),
    supabase.from('charity_contributions').select('amount_pence, charity:charities(name)'),
    supabase.from('winners').select('prize_amount_pence, payment_status, match_type'),
    supabase.from('user_charities').select('charity:charities(name), contribution_percentage'),
  ])

  const monthlyRevenue = subscriptions?.reduce((sum, s) => sum + s.amount_pence, 0) ?? 0
  const totalPrizesPaid = winners?.filter(w => w.payment_status === 'paid').reduce((sum, w) => sum + w.prize_amount_pence, 0) ?? 0
  const totalCharityRaised = contributions?.reduce((sum, c) => sum + c.amount_pence, 0) ?? 0

  // Subscription plan breakdown
  const monthly = subscriptions?.filter(s => s.plan === 'monthly').length ?? 0
  const yearly = subscriptions?.filter(s => s.plan === 'yearly').length ?? 0

  // Winner breakdown
  const match5Count = winners?.filter(w => w.match_type === 'match5').length ?? 0
  const match4Count = winners?.filter(w => w.match_type === 'match4').length ?? 0
  const match3Count = winners?.filter(w => w.match_type === 'match3').length ?? 0

  return (
    <div className="space-y-8 pt-16 lg:pt-0">
      <div>
        <h1 className="text-2xl font-bold text-white">Reports & Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">Platform performance overview</p>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={totalUsers ?? 0} icon={<Users size={20} />} color="purple" />
        <StatCard label="Active Subscribers" value={activeSubscribers ?? 0} icon={<TrendingUp size={20} />} color="cyan" />
        <StatCard label="Monthly Revenue" value={formatPence(monthlyRevenue)} sub="from active subs" icon={<Trophy size={20} />} color="amber" />
        <StatCard label="Charity Raised" value={formatPence(totalCharityRaised)} icon={<Heart size={20} />} color="emerald" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subscription breakdown */}
        <Card>
          <h2 className="font-semibold text-white mb-4">Subscription Plans</h2>
          <div className="space-y-3">
            {[
              { label: 'Monthly', count: monthly, total: activeSubscribers ?? 1, color: 'bg-purple-500' },
              { label: 'Yearly', count: yearly, total: activeSubscribers ?? 1, color: 'bg-cyan-500' },
            ].map(item => (
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-400">{item.label}</span>
                  <span className="text-white font-medium">{item.count}</span>
                </div>
                <div className="h-2 rounded-full bg-[#1e1e2e]">
                  <div className={`h-2 rounded-full ${item.color}`}
                    style={{ width: `${(item.count / item.total) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Draw statistics */}
        <Card>
          <h2 className="font-semibold text-white mb-4">Draw Statistics</h2>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-[#1e1e2e]">
              <span className="text-gray-400 text-sm">Total Draws Published</span>
              <span className="text-white font-medium">{totalDraws}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#1e1e2e]">
              <span className="text-gray-400 text-sm">🏆 Jackpot Winners</span>
              <span className="text-purple-400 font-medium">{match5Count}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#1e1e2e]">
              <span className="text-gray-400 text-sm">🥇 4-Match Winners</span>
              <span className="text-cyan-400 font-medium">{match4Count}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#1e1e2e]">
              <span className="text-gray-400 text-sm">🥉 3-Match Winners</span>
              <span className="text-emerald-400 font-medium">{match3Count}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-400 text-sm">Total Prizes Paid</span>
              <span className="text-amber-400 font-medium">{formatPence(totalPrizesPaid)}</span>
            </div>
          </div>
        </Card>

        {/* Charity contributions */}
        <Card className="lg:col-span-2">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Heart size={18} className="text-pink-400" /> Charity Contribution Summary
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="rounded-xl bg-[#0a0a0f] p-4">
              <p className="text-2xl font-black text-emerald-400">{formatPence(totalCharityRaised)}</p>
              <p className="text-xs text-gray-500 mt-1">Total Raised</p>
            </div>
            <div className="rounded-xl bg-[#0a0a0f] p-4">
              <p className="text-2xl font-black text-purple-400">{charityBreakdown?.length ?? 0}</p>
              <p className="text-xs text-gray-500 mt-1">Active Donors</p>
            </div>
            <div className="rounded-xl bg-[#0a0a0f] p-4">
              <p className="text-2xl font-black text-cyan-400">
                {charityBreakdown && charityBreakdown.length > 0
                  ? Math.round(charityBreakdown.reduce((sum, c) => sum + c.contribution_percentage, 0) / charityBreakdown.length)
                  : 10}%
              </p>
              <p className="text-xs text-gray-500 mt-1">Avg Contribution</p>
            </div>
            <div className="rounded-xl bg-[#0a0a0f] p-4">
              <p className="text-2xl font-black text-amber-400">{formatPence(monthlyRevenue * 0.1)}</p>
              <p className="text-xs text-gray-500 mt-1">This Month (est.)</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
