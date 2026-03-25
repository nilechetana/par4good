import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe/client'
import { createAdminClient } from '@/lib/supabase/server'
import { sendSubscriptionConfirmEmail } from '@/lib/email/resend'
import Stripe from 'stripe'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = await createAdminClient()

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const userId = session.metadata?.user_id
      const plan = session.metadata?.plan
      if (!userId || !plan) break

      const stripeSubscription = await stripe.subscriptions.retrieve(session.subscription as string) as unknown as { id: string; items: { data: { price: { unit_amount: number } }[] }; current_period_start: number; current_period_end: number }
      const amountPence = stripeSubscription.items.data[0].price.unit_amount ?? 0
      await supabase.from('subscriptions').upsert({
        user_id: userId,
        stripe_customer_id: session.customer as string,
        stripe_subscription_id: stripeSubscription.id,
        plan,
        status: 'active',
        amount_pence: amountPence,
        current_period_start: new Date(stripeSubscription.current_period_start * 1000).toISOString(),
        current_period_end: new Date(stripeSubscription.current_period_end * 1000).toISOString(),
      }, { onConflict: 'user_id' })
      // Send welcome email
      const { data: profile } = await supabase.from('profiles').select('email, full_name').eq('id', userId).single()
      if (profile?.email) {
        await sendSubscriptionConfirmEmail({ to: profile.email, name: profile.full_name ?? 'Member', plan, amount: amountPence }).catch(() => {})
      }
      break
    }

    case 'customer.subscription.updated': {
      const sub = event.data.object as unknown as { id: string; status: string; current_period_start: number; current_period_end: number }
      await supabase.from('subscriptions')
        .update({
          status: sub.status === 'active' ? 'active' : sub.status === 'past_due' ? 'past_due' : 'lapsed',
          current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
          current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
        })
        .eq('stripe_subscription_id', sub.id)
      break
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as unknown as { id: string }
      await supabase.from('subscriptions')
        .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
        .eq('stripe_subscription_id', sub.id)
      break
    }
  }

  return NextResponse.json({ received: true })
}
