'use client'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, Badge } from '@/components/ui/index'
import Button from '@/components/ui/Button'
import { formatPence } from '@/lib/utils'
import { Heart, Search, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import type { Charity, UserCharity } from '@/types'

export default function CharityPage() {
  const [charities, setCharities] = useState<Charity[]>([])
  const [userCharity, setUserCharity] = useState<UserCharity | null>(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [percentage, setPercentage] = useState(10)
  const [saving, setSaving] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const supabase = createClient()

  const fetchData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const [{ data: c }, { data: uc }] = await Promise.all([
      supabase.from('charities').select('*').eq('is_active', true).order('is_featured', { ascending: false }),
      supabase.from('user_charities').select('*, charity:charities(*)').eq('user_id', user.id).single(),
    ])
    setCharities(c ?? [])
    if (uc) { setUserCharity(uc); setSelectedId(uc.charity_id ?? null); setPercentage(uc.contribution_percentage) }
  }, [supabase])

  useEffect(() => { fetchData() }, [fetchData])

  const categories = ['All', ...Array.from(new Set(charities.map(c => c.category).filter((c): c is string => !!c)))]
  const filtered = charities.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase())
    const matchCat = category === 'All' || c.category === category
    return matchSearch && matchCat
  })

  async function handleSave() {
    if (!selectedId) { toast.error('Please select a charity'); return }
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const payload = { user_id: user.id, charity_id: selectedId, contribution_percentage: percentage }
    const { error } = userCharity
      ? await supabase.from('user_charities').update({ charity_id: selectedId, contribution_percentage: percentage }).eq('user_id', user.id)
      : await supabase.from('user_charities').insert(payload)

    if (error) toast.error(error.message)
    else { toast.success('Charity preference saved!'); fetchData() }
    setSaving(false)
  }

  return (
    <div className="space-y-6 pt-16 lg:pt-0">
      <div>
        <h1 className="text-2xl font-bold text-white">My Charity</h1>
        <p className="text-gray-500 text-sm mt-1">Choose who benefits from your subscription</p>
      </div>

      {/* Contribution slider */}
      <Card>
        <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
          <Heart size={18} className="text-pink-400" /> Contribution Percentage
        </h2>
        <div className="flex items-center gap-4">
          <input type="range" min={10} max={50} step={5} value={percentage}
            onChange={e => setPercentage(parseInt(e.target.value))}
            className="flex-1 accent-purple-500" />
          <span className="text-2xl font-black gradient-text w-16 text-right">{percentage}%</span>
        </div>
        <p className="text-xs text-gray-500 mt-2">Minimum 10% · Maximum 50% of your subscription fee</p>
      </Card>

      {/* Search & filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
          <input
            placeholder="Search charities..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#1e1e2e] bg-[#0a0a0f] text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {categories.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)}
              className={`px-3 py-2 rounded-xl text-xs font-medium transition-all
                ${category === cat ? 'bg-purple-600 text-white' : 'border border-[#1e1e2e] text-gray-400 hover:text-white'}`}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Charity grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map(charity => {
          const isSelected = selectedId === charity.id
          return (
            <button key={charity.id} onClick={() => setSelectedId(charity.id)}
              className={`rounded-2xl border text-left overflow-hidden transition-all duration-200
                ${isSelected ? 'border-purple-500 ring-2 ring-purple-500/30' : 'border-[#1e1e2e] hover:border-purple-800/50'}`}>
              <div className="h-32 overflow-hidden relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={charity.image_url ?? ''} alt={charity.name} className="w-full h-full object-cover" />
                {isSelected && (
                  <div className="absolute inset-0 bg-purple-900/40 flex items-center justify-center">
                    <CheckCircle className="text-white" size={32} />
                  </div>
                )}
                {charity.is_featured && (
                  <span className="absolute top-2 left-2 text-xs bg-purple-600 text-white px-2 py-0.5 rounded-full">Featured</span>
                )}
              </div>
              <div className="p-4 bg-[#12121a]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white text-sm">{charity.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{charity.description}</p>
                  </div>
                  <Badge variant="purple">{charity.category}</Badge>
                </div>
                <p className="text-xs text-emerald-400 mt-2">Raised: {formatPence(charity.total_raised)}</p>
              </div>
            </button>
          )
        })}
      </div>

      {/* Save button */}
      <div className="sticky bottom-4">
        <Button onClick={handleSave} loading={saving} size="lg" className="w-full shadow-2xl shadow-purple-900/50">
          Save Charity Preference
        </Button>
      </div>
    </div>
  )
}
