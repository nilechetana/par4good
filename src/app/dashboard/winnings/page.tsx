'use client'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, Badge } from '@/components/ui/index'
import Button from '@/components/ui/Button'
import { formatPence, formatMonth } from '@/lib/utils'
import { Award, Upload, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import type { Winner } from '@/types'

export default function WinningsPage() {
  const [winners, setWinners] = useState<Winner[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState<string | null>(null)
  const supabase = createClient()

  const fetchWinnings = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('winners')
      .select('*, draw:draws(draw_month, winning_numbers)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setWinners(data ?? [])
    setLoading(false)
  }, [supabase])

  useEffect(() => { fetchWinnings() }, [fetchWinnings])

  async function handleProofUpload(winnerId: string, file: File) {
    setUploading(winnerId)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Upload to Supabase Storage
    const path = `proofs/${user.id}/${winnerId}/${file.name}`
    const { error: uploadError } = await supabase.storage.from('winner-proofs').upload(path, file, { upsert: true })
    if (uploadError) { toast.error('Upload failed: ' + uploadError.message); setUploading(null); return }

    const { data: { publicUrl } } = supabase.storage.from('winner-proofs').getPublicUrl(path)

    const { error } = await supabase.from('winners').update({
      proof_url: publicUrl,
      verification_status: 'submitted',
      proof_submitted_at: new Date().toISOString(),
    }).eq('id', winnerId)

    if (error) toast.error(error.message)
    else { toast.success('Proof submitted! Admin will review shortly.'); fetchWinnings() }
    setUploading(null)
  }

  const totalWon = winners.reduce((sum, w) => sum + w.prize_amount_pence, 0)
  const totalPaid = winners.filter(w => w.payment_status === 'paid').reduce((sum, w) => sum + w.prize_amount_pence, 0)

  const matchLabel = (type: string) => ({ match5: '🏆 Jackpot (5-Match)', match4: '🥇 Major Prize (4-Match)', match3: '🥉 Prize (3-Match)' }[type] ?? type)
  const verificationVariant = (s: string) => ({ pending: 'warning', submitted: 'info', approved: 'success', rejected: 'danger' }[s] ?? 'default') as 'warning' | 'info' | 'success' | 'danger'

  return (
    <div className="space-y-6 pt-16 lg:pt-0">
      <div>
        <h1 className="text-2xl font-bold text-white">My Winnings</h1>
        <p className="text-gray-500 text-sm mt-1">Track your prizes and verification status</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="text-center">
          <p className="text-sm text-gray-400">Total Won</p>
          <p className="text-3xl font-black gradient-text mt-1">{formatPence(totalWon)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-400">Total Paid</p>
          <p className="text-3xl font-black text-emerald-400 mt-1">{formatPence(totalPaid)}</p>
        </Card>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2].map(i => <div key={i} className="h-32 rounded-2xl bg-[#1e1e2e] animate-pulse" />)}</div>
      ) : winners.length === 0 ? (
        <Card className="text-center py-16">
          <Award className="text-gray-600 mx-auto mb-3" size={48} />
          <p className="text-gray-400 font-medium">No winnings yet</p>
          <p className="text-gray-600 text-sm mt-1">Keep entering draws — your win is coming!</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {winners.map(winner => (
            <Card key={winner.id} className={winner.match_type === 'match5' ? 'border-purple-500/40' : ''}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-white">{matchLabel(winner.match_type)}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {winner.draw?.draw_month ? formatMonth(winner.draw.draw_month) : ''}
                  </p>
                  <p className="text-2xl font-black text-emerald-400 mt-2">{formatPence(winner.prize_amount_pence)}</p>
                </div>

                <div className="flex flex-col gap-2 sm:items-end">
                  <div className="flex gap-2 flex-wrap">
                    <Badge variant={verificationVariant(winner.verification_status)}>
                      Verification: {winner.verification_status}
                    </Badge>
                    <Badge variant={winner.payment_status === 'paid' ? 'success' : 'warning'}>
                      Payment: {winner.payment_status}
                    </Badge>
                  </div>

                  {/* Proof upload */}
                  {winner.verification_status === 'pending' && (
                    <div>
                      <label className="cursor-pointer">
                        <input type="file" accept="image/*,.pdf" className="hidden"
                          onChange={e => { if (e.target.files?.[0]) handleProofUpload(winner.id, e.target.files[0]) }} />
                        <Button size="sm" variant="secondary" loading={uploading === winner.id} className="pointer-events-none">
                          <Upload size={14} /> Upload Proof
                        </Button>
                      </label>
                      <p className="text-xs text-gray-600 mt-1">Upload screenshot from your golf platform</p>
                    </div>
                  )}

                  {winner.verification_status === 'submitted' && (
                    <p className="text-xs text-cyan-400 flex items-center gap-1">
                      <CheckCircle size={12} /> Proof submitted — awaiting review
                    </p>
                  )}

                  {winner.verification_status === 'approved' && winner.payment_status === 'pending' && (
                    <p className="text-xs text-emerald-400">✓ Approved — payment processing</p>
                  )}
                </div>
              </div>

              {winner.admin_notes && (
                <div className="mt-3 pt-3 border-t border-[#1e1e2e]">
                  <p className="text-xs text-gray-500">Admin note: {winner.admin_notes}</p>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
