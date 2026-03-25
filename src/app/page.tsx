import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Button from '@/components/ui/Button'
import { Trophy, Heart, Target, TrendingUp, Star, ArrowRight, CheckCircle } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="hero-gradient relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* Background orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-purple-800/50 bg-purple-900/20 text-purple-300 text-sm mb-8">
            <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
            Monthly draw now open — £12,400 prize pool
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight mb-6">
            Golf that{' '}
            <span className="gradient-text">changes lives.</span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Track your Stableford scores, enter monthly prize draws, and automatically support the charities you care about — all in one platform.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/signup">
              <Button size="lg" className="group">
                Start for £19.99/month
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/#how-it-works">
              <Button variant="outline" size="lg">See how it works</Button>
            </Link>
          </div>

          {/* Social proof */}
          <div className="mt-14 flex flex-wrap justify-center gap-8 text-center">
            {[
              { value: '2,400+', label: 'Active Members' },
              { value: '£84,000+', label: 'Raised for Charity' },
              { value: '£124,000+', label: 'Prizes Paid Out' },
            ].map(stat => (
              <div key={stat.label}>
                <p className="text-2xl font-black gradient-text">{stat.value}</p>
                <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-600">
          <span className="text-xs">Scroll to explore</span>
          <div className="w-px h-8 bg-gradient-to-b from-gray-600 to-transparent" />
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────── */}
      <section id="how-it-works" className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-purple-400 text-sm font-semibold uppercase tracking-widest mb-3">Simple by design</p>
            <h2 className="text-4xl font-black text-white">Three steps. Real impact.</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                icon: <Target className="text-purple-400" size={28} />,
                title: 'Subscribe & Score',
                desc: 'Choose your plan, enter your last 5 Stableford scores, and you\'re automatically entered into the monthly draw.',
                color: 'border-purple-800/30 bg-purple-900/10',
              },
              {
                step: '02',
                icon: <Trophy className="text-cyan-400" size={28} />,
                title: 'Win Monthly Prizes',
                desc: 'Match 3, 4, or all 5 winning numbers drawn each month. Jackpot rolls over if unclaimed — it keeps growing.',
                color: 'border-cyan-800/30 bg-cyan-900/10',
              },
              {
                step: '03',
                icon: <Heart className="text-pink-400" size={28} />,
                title: 'Give Automatically',
                desc: 'A portion of every subscription goes directly to your chosen charity. No extra steps. Just play and give.',
                color: 'border-pink-800/30 bg-pink-900/10',
              },
            ].map(item => (
              <div key={item.step} className={`rounded-2xl border p-8 relative overflow-hidden ${item.color}`}>
                <span className="absolute top-4 right-6 text-6xl font-black text-white/5">{item.step}</span>
                <div className="mb-4">{item.icon}</div>
                <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRIZE POOLS ──────────────────────────────────────── */}
      <section id="prizes" className="py-24 px-4 bg-[#0d0d14]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-cyan-400 text-sm font-semibold uppercase tracking-widest mb-3">Monthly draw</p>
            <h2 className="text-4xl font-black text-white">Three ways to win.</h2>
            <p className="text-gray-400 mt-4 max-w-xl mx-auto">Every month, five winning numbers are drawn. Match enough and you win a share of the prize pool.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {[
              { match: '5 Numbers', share: '40%', label: 'Jackpot', rollover: true, color: 'from-purple-600 to-purple-800', glow: 'shadow-purple-900/50' },
              { match: '4 Numbers', share: '35%', label: 'Major Prize', rollover: false, color: 'from-cyan-600 to-cyan-800', glow: 'shadow-cyan-900/50' },
              { match: '3 Numbers', share: '25%', label: 'Prize', rollover: false, color: 'from-emerald-600 to-emerald-800', glow: 'shadow-emerald-900/50' },
            ].map(tier => (
              <div key={tier.match} className={`rounded-2xl bg-gradient-to-br ${tier.color} p-px shadow-xl ${tier.glow}`}>
                <div className="rounded-2xl bg-[#0d0d14] p-8 h-full">
                  <p className="text-sm text-gray-400 mb-1">{tier.label}</p>
                  <p className="text-4xl font-black text-white mb-1">{tier.share}</p>
                  <p className="text-sm text-gray-500 mb-4">of monthly prize pool</p>
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold
                          ${i < parseInt(tier.match) ? `bg-gradient-to-br ${tier.color} text-white` : 'bg-[#1e1e2e] text-gray-600'}`}>
                          ★
                        </div>
                      ))}
                    </div>
                  </div>
                  {tier.rollover && (
                    <p className="mt-4 text-xs text-purple-400 flex items-center gap-1">
                      <TrendingUp size={12} /> Jackpot rolls over if unclaimed
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Draw number display */}
          <div className="rounded-2xl border border-[#1e1e2e] bg-[#12121a] p-8 text-center">
            <p className="text-sm text-gray-500 mb-4">Last month&apos;s winning numbers</p>
            <div className="flex justify-center gap-3 flex-wrap">
              {[7, 14, 22, 31, 38].map(n => (
                <div key={n} className="draw-ball">{n}</div>
              ))}
            </div>
            <p className="text-xs text-gray-600 mt-4">Next draw: 1st February 2026</p>
          </div>
        </div>
      </section>

      {/* ── CHARITY SPOTLIGHT ────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-pink-400 text-sm font-semibold uppercase tracking-widest mb-3">Give back</p>
            <h2 className="text-4xl font-black text-white">Your game. Their future.</h2>
            <p className="text-gray-400 mt-4 max-w-xl mx-auto">Choose from our verified charity partners. At least 10% of your subscription goes directly to them.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { name: 'Golf Foundation', category: 'Youth Sport', raised: '£18,400', img: 'https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=400&q=80' },
              { name: 'Macmillan Cancer Support', category: 'Health', raised: '£24,100', img: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&q=80' },
              { name: 'Help for Heroes', category: 'Veterans', raised: '£12,800', img: 'https://images.unsplash.com/photo-1569025690938-a00729c9e1f9?w=400&q=80' },
            ].map(charity => (
              <div key={charity.name} className="rounded-2xl border border-[#1e1e2e] overflow-hidden group hover:border-purple-800/50 transition-all duration-300">
                <div className="h-40 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={charity.img} alt={charity.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-5">
                  <span className="text-xs text-purple-400 font-medium">{charity.category}</span>
                  <h3 className="text-white font-bold mt-1 mb-2">{charity.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Raised by members</span>
                    <span className="text-sm font-bold text-emerald-400">{charity.raised}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link href="/charities">
              <Button variant="outline">View all charities <ArrowRight size={16} /></Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── PRICING ──────────────────────────────────────────── */}
      <section className="py-24 px-4 bg-[#0d0d14]">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-purple-400 text-sm font-semibold uppercase tracking-widest mb-3">Pricing</p>
            <h2 className="text-4xl font-black text-white">Simple, transparent pricing.</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                plan: 'Monthly',
                price: '£19.99',
                period: '/month',
                features: ['Monthly prize draw entry', 'Score tracking (5 scores)', 'Charity contribution', 'Winner verification', 'Full dashboard access'],
                cta: 'Start Monthly',
                highlight: false,
              },
              {
                plan: 'Yearly',
                price: '£199.99',
                period: '/year',
                badge: 'Save £39.89',
                features: ['Everything in Monthly', '2 months free', 'Priority draw entry', 'Yearly charity report', 'Early access to features'],
                cta: 'Start Yearly',
                highlight: true,
              },
            ].map(plan => (
              <div key={plan.plan} className={`rounded-2xl p-px ${plan.highlight ? 'bg-gradient-to-br from-purple-600 to-cyan-600' : 'bg-[#1e1e2e]'}`}>
                <div className="rounded-2xl bg-[#0d0d14] p-8 h-full">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-white">{plan.plan}</h3>
                    {plan.badge && (
                      <span className="text-xs bg-purple-900/50 text-purple-300 border border-purple-700 px-2 py-1 rounded-full">{plan.badge}</span>
                    )}
                  </div>
                  <div className="mb-6">
                    <span className="text-4xl font-black text-white">{plan.price}</span>
                    <span className="text-gray-500 text-sm">{plan.period}</span>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map(f => (
                      <li key={f} className="flex items-center gap-2 text-sm text-gray-400">
                        <CheckCircle size={16} className="text-emerald-400 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link href={`/signup?plan=${plan.plan.toLowerCase()}`}>
                    <Button variant={plan.highlight ? 'primary' : 'outline'} className="w-full">{plan.cta}</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ─────────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="rounded-3xl border border-purple-800/30 bg-gradient-to-br from-purple-900/20 to-cyan-900/10 p-12">
            <Star className="text-purple-400 mx-auto mb-4" size={32} />
            <h2 className="text-4xl font-black text-white mb-4">Ready to play with purpose?</h2>
            <p className="text-gray-400 mb-8">Join thousands of golfers who are winning prizes and changing lives every month.</p>
            <Link href="/signup">
              <Button size="lg" className="group">
                Join Par4Good Today
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
