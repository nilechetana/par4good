'use client'
import { useState } from 'react'
import Button from '@/components/ui/Button'
import { Heart } from 'lucide-react'
import toast from 'react-hot-toast'

const PRESET_AMOUNTS = [500, 1000, 2500, 5000] // pence

export default function DonateButton({ charityId, charityName }: { charityId: string; charityName: string }) {
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState(1000)
  const [custom, setCustom] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleDonate() {
    const finalAmount = custom ? Math.round(parseFloat(custom) * 100) : amount
    if (finalAmount < 100) { toast.error('Minimum donation is £1.00'); return }
    setLoading(true)
    const res = await fetch('/api/donations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ charityId, charityName, amountPence: finalAmount }),
    })
    const data = await res.json()
    if (data.url) {
      window.location.href = data.url
    } else {
      toast.error(data.error ?? 'Something went wrong')
      setLoading(false)
    }
  }

  return (
    <div>
      {!open ? (
        <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
          <Heart size={14} /> Donate
        </Button>
      ) : (
        <div className="mt-3 p-4 rounded-xl border border-pink-800/40 bg-pink-900/10 space-y-3">
          <p className="text-xs font-semibold text-pink-300">One-time donation to {charityName}</p>
          <div className="flex gap-2 flex-wrap">
            {PRESET_AMOUNTS.map(p => (
              <button key={p} onClick={() => { setAmount(p); setCustom('') }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                  ${amount === p && !custom ? 'bg-pink-600 text-white' : 'border border-[#1e1e2e] text-gray-400 hover:text-white'}`}>
                £{(p / 100).toFixed(0)}
              </button>
            ))}
          </div>
          <input
            type="number"
            placeholder="Custom amount (£)"
            value={custom}
            onChange={e => setCustom(e.target.value)}
            className="w-full rounded-xl border border-[#1e1e2e] bg-[#0a0a0f] px-3 py-2 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
          <div className="flex gap-2">
            <Button size="sm" variant="danger" onClick={() => setOpen(false)} className="flex-1">Cancel</Button>
            <Button size="sm" loading={loading} onClick={handleDonate} className="flex-1 bg-pink-600 hover:bg-pink-500">
              Donate £{custom || (amount / 100).toFixed(0)}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
