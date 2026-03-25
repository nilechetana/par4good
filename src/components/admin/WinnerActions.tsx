'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import { CheckCircle, XCircle, DollarSign } from 'lucide-react'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

export default function WinnerActions({ winner }: {
  winner: { id: string; verification_status: string; payment_status: string; user_id: string; prize_amount_pence: number }
}) {
  const [loading, setLoading] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  async function updateWinner(updates: Record<string, string>) {
    const key = Object.keys(updates)[0]
    setLoading(key)
    const { error } = await supabase.from('winners').update(updates).eq('id', winner.id)
    if (error) { toast.error(error.message); setLoading(null); return }

    // Trigger email notification on approval
    if (updates.verification_status === 'approved') {
      await fetch('/api/email/winner-approved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ winnerId: winner.id, userId: winner.user_id, prizeAmount: winner.prize_amount_pence }),
      }).catch(() => {})
    }

    toast.success('Winner updated')
    router.refresh()
    setLoading(null)
  }

  return (
    <div className="flex flex-wrap gap-2 shrink-0">
      {winner.verification_status === 'submitted' && (
        <>
          <Button size="sm" variant="secondary" loading={loading === 'verification_status'}
            onClick={() => updateWinner({ verification_status: 'approved' })}>
            <CheckCircle size={14} /> Approve
          </Button>
          <Button size="sm" variant="danger" loading={loading === 'verification_status'}
            onClick={() => updateWinner({ verification_status: 'rejected' })}>
            <XCircle size={14} /> Reject
          </Button>
        </>
      )}
      {winner.verification_status === 'approved' && winner.payment_status === 'pending' && (
        <Button size="sm" variant="primary" loading={loading === 'payment_status'}
          onClick={() => updateWinner({ payment_status: 'paid', paid_at: new Date().toISOString() })}>
          <DollarSign size={14} /> Mark Paid
        </Button>
      )}
    </div>
  )
}
