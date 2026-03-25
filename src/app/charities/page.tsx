import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { formatPence } from '@/lib/utils'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import DonateButton from '@/components/ui/DonateButton'
import { Heart, ExternalLink } from 'lucide-react'

export default async function CharitiesPage() {
  const supabase = await createClient()
  const { data: charities } = await supabase
    .from('charities')
    .select('*, charity_events(*)')
    .eq('is_active', true)
    .order('is_featured', { ascending: false })

  const categories = ['All', ...Array.from(new Set(charities?.map(c => c.category).filter(Boolean) ?? []))]

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Navbar />
      <div className="pt-24 pb-20 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-pink-800/50 bg-pink-900/20 text-pink-300 text-sm mb-6">
              <Heart size={14} /> Supporting {charities?.length ?? 0} charities
            </div>
            <h1 className="text-5xl font-black text-white mb-4">
              Your game. <span className="gradient-text">Their future.</span>
            </h1>
            <p className="text-gray-400 max-w-xl mx-auto">
              Every subscription contributes to these verified charities. Choose yours and make every round count.
            </p>
          </div>

          {/* Featured */}
          {charities?.filter(c => c.is_featured).map(charity => (
            <div key={charity.id} className="rounded-3xl border border-purple-800/30 bg-gradient-to-br from-purple-900/20 to-[#12121a] overflow-hidden mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="h-64 md:h-auto overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={charity.image_url ?? ''} alt={charity.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-8 flex flex-col justify-center">
                  <span className="text-xs text-purple-400 font-semibold uppercase tracking-widest mb-2">⭐ Featured Charity</span>
                  <h2 className="text-2xl font-black text-white mb-3">{charity.name}</h2>
                  <p className="text-gray-400 text-sm mb-4">{charity.long_description || charity.description}</p>
                  <div className="flex items-center gap-4 mb-6">
                    <div>
                      <p className="text-xs text-gray-500">Raised by members</p>
                      <p className="text-xl font-bold text-emerald-400">{formatPence(charity.total_raised)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Category</p>
                      <p className="text-sm font-medium text-white">{charity.category}</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Link href="/signup"><Button size="sm">Support This Charity</Button></Link>
                    {charity.website_url && (
                      <a href={charity.website_url} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm"><ExternalLink size={14} /> Website</Button>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* All charities grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {charities?.filter(c => !c.is_featured).map(charity => (
              <div key={charity.id} className="rounded-2xl border border-[#1e1e2e] overflow-hidden hover:border-purple-800/50 transition-all duration-300 group">
                <div className="h-44 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={charity.image_url ?? ''} alt={charity.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-5 bg-[#12121a]">
                  <span className="text-xs text-purple-400 font-medium">{charity.category}</span>
                  <h3 className="text-white font-bold mt-1 mb-2">{charity.name}</h3>
                  <p className="text-xs text-gray-500 line-clamp-2 mb-3">{charity.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-400 font-medium">{formatPence(charity.total_raised)} raised</span>
                    <div className="flex gap-2">
                      <Link href="/signup"><Button size="sm" variant="outline">Support</Button></Link>
                      <DonateButton charityId={charity.id} charityName={charity.name} />
                    </div>
                  </div>

                  {/* Upcoming events */}
                  {charity.charity_events?.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-[#1e1e2e]">
                      <p className="text-xs text-gray-500 mb-1">Upcoming events</p>
                      {charity.charity_events.slice(0, 1).map((event: { id: string; title: string; event_date: string }) => (
                        <p key={event.id} className="text-xs text-cyan-400">
                          {event.title} · {new Date(event.event_date).toLocaleDateString('en-GB')}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center mt-16">
            <p className="text-gray-400 mb-4">Ready to start giving back through golf?</p>
            <Link href="/signup"><Button size="lg">Subscribe & Choose Your Charity</Button></Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
