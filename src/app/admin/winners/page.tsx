import { createClient } from '@/lib/supabase/server'
import { Card, Badge } from '@/components/ui/index'
import { formatPence, formatMonth } from '@/lib/utils'
import WinnerActions from '@/components/admin/WinnerActions'

export default async function AdminWinnersPage() {
  const supabase = await createClient()

  const { data: winners } = await supabase
    .from('winners')
    .select('*, profile:profiles(full_name, email), draw:draws(draw_month, winning_numbers)')
    .order('created_at', { ascending: false })

  const pending = winners?.filter(w => w.verification_status === 'pending').length ?? 0
  const submitted = winners?.filter(w => w.verification_status === 'submitted').length ?? 0

  return (
    <div className="space-y-6 pt-16 lg:pt-0">
      <div>
        <h1 className="text-2xl font-bold text-white">Winners Management</h1>
        <p className="text-gray-500 text-sm mt-1">
          {pending} pending verification · {submitted} awaiting review
        </p>
      </div>

      {!winners || winners.length === 0 ? (
        <Card className="text-center py-16">
          <p className="text-gray-400">No winners yet</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {winners.map(winner => (
            <Card key={winner.id}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-white">
                      {winner.match_type === 'match5' ? '🏆 Jackpot' : winner.match_type === 'match4' ? '🥇 4-Match' : '🥉 3-Match'}
                    </p>
                    <Badge variant={winner.verification_status === 'approved' ? 'success' : winner.verification_status === 'rejected' ? 'danger' : winner.verification_status === 'submitted' ? 'info' : 'warning'}>
                      {winner.verification_status}
                    </Badge>
                    <Badge variant={winner.payment_status === 'paid' ? 'success' : 'warning'}>
                      {winner.payment_status}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-400">{winner.profile?.full_name} · {winner.profile?.email}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {winner.draw?.draw_month ? formatMonth(winner.draw.draw_month) : ''}
                  </p>
                  <p className="text-xl font-bold text-emerald-400 mt-2">{formatPence(winner.prize_amount_pence)}</p>

                  {winner.proof_url && (
                    <a href={winner.proof_url} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-cyan-400 hover:text-cyan-300 mt-1 inline-block">
                      View proof →
                    </a>
                  )}
                </div>

                <WinnerActions winner={winner} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
