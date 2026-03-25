import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { sendDrawResultEmail } from '@/lib/email/resend'
import { format, parseISO } from 'date-fns'

export async function POST(req: NextRequest) {
  const { drawId } = await req.json()
  if (!drawId) return NextResponse.json({ error: 'drawId required' }, { status: 400 })

  const supabase = await createAdminClient()

  // Get draw details
  const { data: draw } = await supabase
    .from('draws')
    .select('*')
    .eq('id', drawId)
    .single()

  if (!draw) return NextResponse.json({ error: 'Draw not found' }, { status: 404 })

  // Get all entries with user profiles
  const { data: entries } = await supabase
    .from('draw_entries')
    .select('user_id, scores, match_count, profile:profiles(email, full_name)')
    .eq('draw_id', drawId)

  if (!entries || entries.length === 0) return NextResponse.json({ sent: 0 })

  const drawMonth = format(parseISO(draw.draw_month), 'MMMM yyyy')
  let sent = 0

  for (const entry of entries) {
    const profile = (Array.isArray(entry.profile) ? entry.profile[0] : entry.profile) as { email: string; full_name: string } | null
    if (!profile?.email) continue

    // Check if this user is a winner and get prize amount
    const { data: winnerRecord } = await supabase
      .from('winners')
      .select('prize_amount_pence')
      .eq('draw_id', drawId)
      .eq('user_id', entry.user_id)
      .single()

    await sendDrawResultEmail({
      to: profile.email,
      name: profile.full_name ?? 'Member',
      drawMonth,
      winningNumbers: draw.winning_numbers,
      userScores: entry.scores,
      matchCount: entry.match_count,
      prizeAmount: winnerRecord?.prize_amount_pence,
    }).catch(() => {})

    sent++
  }

  return NextResponse.json({ sent })
}
