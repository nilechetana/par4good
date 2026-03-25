import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { StatCard, Badge, Card } from '@/components/ui/index'
import { formatPence, formatDate, formatMonth } from '@/lib/utils'
import { Target, Heart, Trophy, Award, ArrowRight, AlertCircle } from 'lucide-react'
import Button from '@/components/ui/Button'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [
    { data: subscription },
    { data: scores },
    { data: userCharity },
    { data: recentWinnings },
    { data: upcomingDraw },
  ] = await Promise.all([
    supabase.from('subscriptions').select('*').eq('user_id', user.id).single(),
    supabase.from('golf_scores').select('*').eq('user_id', user.id).order('played_date', { ascending: false }).limit(5),
    supabase.from('user_charities').select('*, charity:charities(*)').eq('user_id', user.id).single(),
    supabase.from('winners').select('*, draw:draws(draw_month)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(3),
    supabase.from('draws').select('*').eq('status', 'published').order('draw_month', { ascending: false }).limit(1).single(),
  ])

  const totalWon = recentWinnings?.reduce((sum, w) => sum + w.prize_amount_pence, 0) ?? 0
  const subStatusVariant = subscription?.status === 'active' ? 'success' : subscription?.status === 'cancelled' ? 'danger' : 'warning'

  return (
    <div className="space-y-8 pt-16 lg:pt-0">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back — here&apos;s your overview</p>
      </div>

      {/* Subscription alert */}
      {(!subscription || subscription.status !== 'active') && (
        <div className="rounded-xl border border-amber-800/40 bg-amber-900/10 p-4 flex items-center gap-3">
          <AlertCircle className="text-amber-400 shrink-0" size={20} />
          <div className="flex-1">
            <p className="text-sm text-amber-300 font-medium">No active subscription</p>
            <p className="text-xs text-amber-500">Subscribe to enter monthly draws and support charities.</p>
          </div>
          <Link href="/signup"><Button size="sm">Subscribe Now</Button></Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Subscription"
          value={subscription?.status === 'active' ? subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1) : 'Inactive'}
          sub={subscription?.current_period_end ? `Renews ${formatDate(subscription.current_period_end)}` : 'No active plan'}
          icon="💳"
          color={subscription?.status === 'active' ? 'emerald' : 'amber'}
        />
        <StatCard label="Scores Entered" value={scores?.length ?? 0} sub="of 5 maximum" icon={<Target size={20} />} color="purple" />
        <StatCard
          label="Charity Contribution"
          value={`${subscription?.charity_percentage ?? 10}%`}
          sub={userCharity?.charity?.name ?? 'Not selected'}
          icon={<Heart size={20} />}
          color="cyan"
        />
        <StatCard label="Total Won" value={formatPence(totalWon)} sub={`${recentWinnings?.length ?? 0} prizes`} icon={<Award size={20} />} color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Scores */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">My Scores</h2>
            <Link href="/dashboard/scores" className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
              Manage <ArrowRight size={12} />
            </Link>
          </div>
          {scores && scores.length > 0 ? (
            <div className="space-y-2">
              {scores.map((score, i) => (
                <div key={score.id} className="flex items-center justify-between py-2 border-b border-[#1e1e2e] last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-600 w-4">{i + 1}</span>
                    <div>
                      <p className="text-sm text-white font-medium">{score.course_name || 'Golf Course'}</p>
                      <p className="text-xs text-gray-500">{formatDate(score.played_date)}</p>
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-purple-900/30 border border-purple-800/40 flex items-center justify-center">
                    <span className="text-purple-300 font-bold text-sm">{score.score}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Target className="text-gray-600 mx-auto mb-2" size={32} />
              <p className="text-sm text-gray-500">No scores yet</p>
              <Link href="/dashboard/scores"><Button size="sm" className="mt-3">Add Score</Button></Link>
            </div>
          )}
        </Card>

        {/* Draw & Charity */}
        <div className="space-y-4">
          {/* Latest Draw */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-white">Latest Draw</h2>
              <Link href="/dashboard/draws" className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
                History <ArrowRight size={12} />
              </Link>
            </div>
            {upcomingDraw ? (
              <div>
                <p className="text-xs text-gray-500 mb-3">{formatMonth(upcomingDraw.draw_month)}</p>
                <div className="flex gap-2 flex-wrap">
                  {upcomingDraw.winning_numbers.map((n: number) => (
                    <div key={n} className="draw-ball" style={{ width: 40, height: 40, fontSize: '0.875rem' }}>{n}</div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-3">Prize pool: {formatPence(upcomingDraw.total_pool_pence)}</p>
              </div>
            ) : (
              <p className="text-sm text-gray-500">No draws published yet</p>
            )}
          </Card>

          {/* Charity */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-white">My Charity</h2>
              <Link href="/dashboard/charity" className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
                Change <ArrowRight size={12} />
              </Link>
            </div>
            {userCharity?.charity ? (
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={userCharity.charity.image_url ?? ''} alt={userCharity.charity.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{userCharity.charity.name}</p>
                  <p className="text-xs text-gray-500">{userCharity.contribution_percentage}% of subscription</p>
                  <Badge variant="success" className="mt-1">Active</Badge>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <Heart className="text-gray-600 mx-auto mb-2" size={28} />
                <p className="text-sm text-gray-500">No charity selected</p>
                <Link href="/dashboard/charity"><Button size="sm" className="mt-3">Choose Charity</Button></Link>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Recent Winnings */}
      {recentWinnings && recentWinnings.length > 0 && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Recent Winnings</h2>
            <Link href="/dashboard/winnings" className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {recentWinnings.map(w => (
              <div key={w.id} className="flex items-center justify-between py-2 border-b border-[#1e1e2e] last:border-0">
                <div>
                  <p className="text-sm text-white font-medium">
                    {w.match_type === 'match5' ? '🏆 Jackpot' : w.match_type === 'match4' ? '🥇 4-Match' : '🥉 3-Match'}
                  </p>
                  <p className="text-xs text-gray-500">{w.draw?.draw_month ? formatMonth(w.draw.draw_month) : ''}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-emerald-400">{formatPence(w.prize_amount_pence)}</p>
                  <Badge variant={w.payment_status === 'paid' ? 'success' : 'warning'} className="mt-1">
                    {w.payment_status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
