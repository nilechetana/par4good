import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe/client'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { charityId, amountPence, charityName } = await req.json()

  if (!charityId || !amountPence || amountPence < 100) {
    return NextResponse.json({ error: 'Minimum donation is £1.00' }, { status: 400 })
  }

  // Create a one-time Stripe checkout session
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [{
      price_data: {
        currency: 'gbp',
        product_data: {
          name: `Donation to ${charityName}`,
          description: 'One-time charitable donation via Par4Good',
        },
        unit_amount: amountPence,
      },
      quantity: 1,
    }],
    mode: 'payment',
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/charities?donated=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/charities`,
    metadata: {
      type: 'donation',
      charity_id: charityId,
      user_id: user?.id ?? 'anonymous',
      amount_pence: String(amountPence),
    },
  })

  // Log the contribution intent (confirmed via webhook in production)
  if (user) {
    await supabase.from('charity_contributions').insert({
      user_id: user.id,
      charity_id: charityId,
      amount_pence: amountPence,
    })
  }

  return NextResponse.json({ url: session.url })
}
