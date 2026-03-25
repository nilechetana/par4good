import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { sendWinnerApprovedEmail } from '@/lib/email/resend'

export async function POST(req: NextRequest) {
  const { userId, prizeAmount } = await req.json()
  const supabase = await createAdminClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('email, full_name')
    .eq('id', userId)
    .single()

  if (profile?.email) {
    await sendWinnerApprovedEmail({
      to: profile.email,
      name: profile.full_name ?? 'Member',
      prizeAmount,
    }).catch(() => {})
  }

  return NextResponse.json({ ok: true })
}
