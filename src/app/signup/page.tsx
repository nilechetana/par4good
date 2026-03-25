'use client'
import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import { Input } from '@/components/ui/index'
import { CheckCircle } from 'lucide-react'

function SignupForm() {
  const router = useRouter()
  const params = useSearchParams()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    plan: params.get('plan') || 'monthly',
    charityPercentage: 10,
  })

  function update(key: string, value: string | number) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { full_name: form.fullName } },
    })
    if (error) {
      toast.error(error.message)
      setLoading(false)
      return
    }
    toast.success('Account created! Redirecting to checkout...')
    // In production: redirect to Stripe checkout
    router.push('/dashboard')
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-4 py-12">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-lg">
        <Link href="/" className="flex items-center gap-2 justify-center mb-8">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center">
            <span className="text-white font-black">P4</span>
          </div>
          <span className="font-bold text-white text-xl">Par4Good</span>
        </Link>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-3 mb-8">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
                ${step >= s ? 'bg-purple-600 text-white' : 'bg-[#1e1e2e] text-gray-500'}`}>
                {step > s ? <CheckCircle size={16} /> : s}
              </div>
              {s < 3 && <div className={`w-12 h-px ${step > s ? 'bg-purple-600' : 'bg-[#1e1e2e]'}`} />}
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-[#1e1e2e] bg-[#12121a] p-8">
          {/* Step 1: Account */}
          {step === 1 && (
            <>
              <h1 className="text-2xl font-bold text-white mb-1">Create your account</h1>
              <p className="text-gray-500 text-sm mb-6">Step 1 of 3 — Your details</p>
              <div className="space-y-4">
                <Input label="Full Name" placeholder="John Smith" value={form.fullName}
                  onChange={e => update('fullName', e.target.value)} required />
                <Input label="Email" type="email" placeholder="you@example.com" value={form.email}
                  onChange={e => update('email', e.target.value)} required />
                <Input label="Password" type="password" placeholder="Min. 8 characters" value={form.password}
                  onChange={e => update('password', e.target.value)} required />
                <Button className="w-full mt-2" onClick={() => setStep(2)}
                  disabled={!form.fullName || !form.email || form.password.length < 8}>
                  Continue
                </Button>
              </div>
            </>
          )}

          {/* Step 2: Plan */}
          {step === 2 && (
            <>
              <h1 className="text-2xl font-bold text-white mb-1">Choose your plan</h1>
              <p className="text-gray-500 text-sm mb-6">Step 2 of 3 — Subscription</p>
              <div className="space-y-3 mb-6">
                {[
                  { id: 'monthly', label: 'Monthly', price: '£19.99/month', desc: 'Flexible, cancel anytime' },
                  { id: 'yearly', label: 'Yearly', price: '£199.99/year', desc: 'Save £39.89 — 2 months free', badge: 'Best Value' },
                ].map(p => (
                  <button key={p.id} onClick={() => update('plan', p.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-all
                      ${form.plan === p.id ? 'border-purple-500 bg-purple-900/20' : 'border-[#1e1e2e] hover:border-gray-600'}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">{p.label}</span>
                          {p.badge && <span className="text-xs bg-purple-900/50 text-purple-300 border border-purple-700 px-2 py-0.5 rounded-full">{p.badge}</span>}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">{p.desc}</p>
                      </div>
                      <span className="text-white font-bold">{p.price}</span>
                    </div>
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1">Back</Button>
                <Button onClick={() => setStep(3)} className="flex-1">Continue</Button>
              </div>
            </>
          )}

          {/* Step 3: Charity */}
          {step === 3 && (
            <form onSubmit={handleSignup}>
              <h1 className="text-2xl font-bold text-white mb-1">Choose your charity</h1>
              <p className="text-gray-500 text-sm mb-6">Step 3 of 3 — Give back</p>

              <div className="mb-4">
                <label className="text-sm font-medium text-gray-300 block mb-2">
                  Charity contribution: <span className="text-purple-400">{form.charityPercentage}%</span>
                </label>
                <input type="range" min={10} max={50} step={5} value={form.charityPercentage}
                  onChange={e => update('charityPercentage', parseInt(e.target.value))}
                  className="w-full accent-purple-500" />
                <div className="flex justify-between text-xs text-gray-600 mt-1">
                  <span>10% (min)</span><span>50%</span>
                </div>
              </div>

              <div className="rounded-xl border border-[#1e1e2e] bg-[#0a0a0f] p-4 mb-6 text-sm text-gray-400">
                You&apos;ll select your specific charity after signup from our full directory.
              </div>

              <div className="flex gap-3">
                <Button variant="outline" type="button" onClick={() => setStep(2)} className="flex-1">Back</Button>
                <Button type="submit" loading={loading} className="flex-1">Create Account & Subscribe</Button>
              </div>
            </form>
          )}
        </div>

        <p className="text-center text-sm text-gray-500 mt-4">
          Already have an account?{' '}
          <Link href="/login" className="text-purple-400 hover:text-purple-300">Sign in</Link>
        </p>
      </div>
    </div>
  )
}

export default function SignupPage() {
  return <Suspense><SignupForm /></Suspense>
}
