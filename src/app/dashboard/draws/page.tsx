import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, Badge } from '@/components/ui/index'
import { formatPence, formatMonth } from '@/lib/utils'
import { Trophy } from 'lucide-react'

export default async function DrawsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: draws } = await supabase
    .from('draws')
    .select('*, draw_entries!inner(user_id, scores, match_count, is_winner)')
    .eq('status', 'published')
    .eq('draw_entries.user_id', user.id)
    .order('draw_month', { ascending: false })

  return (
    <div className="space-y-6 pt-16 lg:pt-0">
      <div>
        <h1 className="text-2xl font-bold text-white">Draw History</h1>
        <p className="text-gray-500 text-sm mt-1">Your participation in monthly draws</p>
      </div>

      {!draws || draws.length === 0 ? (
        <Card className="text-center py-16">
          <Trophy className="text-gray-600 mx-auto mb-3" size={48} />
          <p className="text-gray-400 font-medium">No draws yet</p>
          <p className="text-gray-600 text-sm mt-1">You&apos;ll appear here once draws are published</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {draws.map((draw) => {
            const entry = draw.draw_entries?.[0]
            const matchCount = entry?.match_count ?? 0
            const isWinner = entry?.is_winner ?? false
            return (
              <Card key={draw.id} className={isWinner ? 'border-purple-500/50 bg-purple-900/10' : ''}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-white">{formatMonth(draw.draw_month)}</h3>
                      {isWinner && <Badge variant="purple">🏆 Winner!</Badge>}
                    </div>
                    <p className="text-xs text-gray-500">Prize pool: {formatPence(draw.total_pool_pence)}</p>
                  </div>

                  <div className="flex flex-col sm:items-end gap-2">
                    {/* Winning numbers */}
                    <div className="flex gap-1.5">
                      {draw.winning_numbers.map((n: number) => {
                        const matched = entry?.scores?.includes(n)
                        return (
                          <div key={n} className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                            ${matched ? 'bg-gradient-to-br from-cyan-600 to-cyan-800 text-white shadow-lg shadow-cyan-900/50' : 'bg-[#1e1e2e] text-gray-500'}`}>
                            {n}
                          </div>
                        )
                      })}
                    </div>
                    <p className="text-xs text-gray-500">
                      {matchCount} match{matchCount !== 1 ? 'es' : ''} · Your scores: {entry?.scores?.join(', ') ?? '—'}
                    </p>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
