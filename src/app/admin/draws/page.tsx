'use client'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, Badge } from '@/components/ui/index'
import Button from '@/components/ui/Button'
import { formatPence, formatMonth } from '@/lib/utils'
import { generateRandomDraw, generateAlgorithmicDraw, calculatePrizePools, countMatches, getMatchType, splitPrize } from '@/lib/draw/engine'
import { Trophy, Play, Zap, CheckCircle, Mail } from 'lucide-react'
import toast from 'react-hot-toast'
import type { Draw } from '@/types'

export default function AdminDrawsPage() {
  const [draws, setDraws] = useState<Draw[]>([])
  const [drawType, setDrawType] = useState<'random' | 'algorithmic'>('random')
  const [simResult, setSimResult] = useState<{ numbers: number[]; pools: ReturnType<typeof calculatePrizePools>; rolloverPence: number } | null>(null)
  const [running, setRunning] = useState(false)
  const [publishing, setPublishing] = useState<string | null>(null)
  const [sendingEmails, setSendingEmails] = useState<string | null>(null)
  const supabase = createClient()

  const fetchDraws = useCallback(async () => {
    const { data } = await supabase.from('draws').select('*').order('draw_month', { ascending: false }).limit(10)
    setDraws(data ?? [])
  }, [supabase])

  useEffect(() => { fetchDraws() }, [fetchDraws])

  async function runSimulation() {
    setRunning(true)
    // Get all active subscriber scores for algorithmic draw
    const { data: scores } = await supabase
      .from('golf_scores')
      .select('score')
    const allScores = scores?.map(s => s.score) ?? []

    const numbers = drawType === 'random'
      ? generateRandomDraw()
      : generateAlgorithmicDraw(allScores)

    const { count: activeSubscribers } = await supabase
      .from('subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active')

    // Fetch unclaimed jackpot rollover from last published draw with no match5 winner
    const { data: lastDraw } = await supabase
      .from('draws')
      .select('jackpot_pool_pence, jackpot_rollover_pence, id')
      .eq('status', 'published')
      .order('draw_month', { ascending: false })
      .limit(1)
      .single()

    let rolloverPence = 0
    if (lastDraw) {
      const { count: match5Count } = await supabase
        .from('winners')
        .select('*', { count: 'exact', head: true })
        .eq('draw_id', lastDraw.id)
        .eq('match_type', 'match5')
      // If no jackpot winner last draw, carry forward the jackpot
      if ((match5Count ?? 0) === 0) {
        rolloverPence = (lastDraw.jackpot_pool_pence ?? 0) + (lastDraw.jackpot_rollover_pence ?? 0)
      }
    }

    const pools = calculatePrizePools(activeSubscribers ?? 0, 1999, 10, rolloverPence)
    setSimResult({ numbers, pools, rolloverPence })
    setRunning(false)
    toast.success(`Simulation complete!${rolloverPence > 0 ? ` Jackpot includes £${(rolloverPence/100).toFixed(2)} rollover.` : ''}`)
  }

  async function publishDraw() {
    if (!simResult) return
    setRunning(true)

    const drawMonth = new Date()
    drawMonth.setDate(1)
    drawMonth.setHours(0, 0, 0, 0)

    // Get all active subscribers with their scores
    const { data: entries } = await supabase
      .from('golf_scores')
      .select('user_id, score')

    // Group scores by user
    const userScores: Record<string, number[]> = {}
    entries?.forEach(e => {
      if (!userScores[e.user_id]) userScores[e.user_id] = []
      userScores[e.user_id].push(e.score)
    })

    // Create draw record
    const { data: draw, error } = await supabase.from('draws').insert({
      draw_month: drawMonth.toISOString(),
      status: 'published',
      draw_type: drawType,
      winning_numbers: simResult.numbers,
      total_pool_pence: simResult.pools.totalPool,
      jackpot_pool_pence: simResult.pools.jackpot,
      match4_pool_pence: simResult.pools.match4Pool,
      match3_pool_pence: simResult.pools.match3Pool,
      jackpot_rollover_pence: simResult.rolloverPence,
      active_subscribers: Object.keys(userScores).length,
      published_at: new Date().toISOString(),
    }).select().single()

    if (error || !draw) { toast.error('Failed to create draw'); setRunning(false); return }

    // Process entries and find winners
    const match5Winners: string[] = [], match4Winners: string[] = [], match3Winners: string[] = []

    for (const [userId, scores] of Object.entries(userScores)) {
      const matchCount = countMatches(scores, simResult.numbers)
      const matchType = getMatchType(matchCount)
      await supabase.from('draw_entries').insert({
        draw_id: draw.id, user_id: userId, scores,
        match_count: matchCount, is_winner: matchType !== null,
      })
      if (matchType === 'match5') match5Winners.push(userId)
      else if (matchType === 'match4') match4Winners.push(userId)
      else if (matchType === 'match3') match3Winners.push(userId)
    }

    // Create winner records
    const winnerInserts = [
      ...match5Winners.map(uid => ({ draw_id: draw.id, user_id: uid, match_type: 'match5', prize_amount_pence: splitPrize(simResult.pools.jackpot, match5Winners.length) })),
      ...match4Winners.map(uid => ({ draw_id: draw.id, user_id: uid, match_type: 'match4', prize_amount_pence: splitPrize(simResult.pools.match4Pool, match4Winners.length) })),
      ...match3Winners.map(uid => ({ draw_id: draw.id, user_id: uid, match_type: 'match3', prize_amount_pence: splitPrize(simResult.pools.match3Pool, match3Winners.length) })),
    ]
    if (winnerInserts.length > 0) await supabase.from('winners').insert(winnerInserts)

    toast.success(`Draw published! ${winnerInserts.length} winner(s) found.`)
    setSimResult(null)
    fetchDraws()
    setRunning(false)
  }

  async function sendDrawEmails(drawId: string) {
    setSendingEmails(drawId)
    const res = await fetch('/api/email/draw-results', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ drawId }),
    })
    const data = await res.json()
    toast.success(`Emails sent to ${data.sent} participants`)
    setSendingEmails(null)
  }

  return (
    <div className="space-y-6 pt-16 lg:pt-0">
      <div>
        <h1 className="text-2xl font-bold text-white">Draw Engine</h1>
        <p className="text-gray-500 text-sm mt-1">Configure, simulate, and publish monthly draws</p>
      </div>

      {/* Draw configuration */}
      <Card>
        <h2 className="font-semibold text-white mb-4">Draw Configuration</h2>
        <div className="flex gap-3 mb-6">
          {(['random', 'algorithmic'] as const).map(type => (
            <button key={type} onClick={() => setDrawType(type)}
              className={`flex-1 py-3 rounded-xl border text-sm font-medium transition-all capitalize
                ${drawType === type ? 'border-purple-500 bg-purple-900/20 text-purple-300' : 'border-[#1e1e2e] text-gray-400 hover:border-gray-600'}`}>
              {type === 'random' ? '🎲 Random Draw' : '⚡ Algorithmic Draw'}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-500 mb-4">
          {drawType === 'random' ? 'Standard lottery-style — 5 numbers drawn randomly from 1–45.' : 'Weighted by most/least frequent user scores across the platform.'}
        </p>

        <div className="flex gap-3">
          <Button onClick={runSimulation} loading={running} variant="secondary" className="flex-1">
            <Play size={16} /> Run Simulation
          </Button>
          {simResult && (
            <Button onClick={publishDraw} loading={running} className="flex-1">
              <Zap size={16} /> Publish Draw
            </Button>
          )}
        </div>
      </Card>

      {/* Simulation result */}
      {simResult && (
        <Card className="border-cyan-800/40 bg-cyan-900/10">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <CheckCircle className="text-cyan-400" size={18} /> Simulation Result
          </h2>
          {simResult.rolloverPence > 0 && (
            <div className="mb-3 px-3 py-2 rounded-xl bg-purple-900/30 border border-purple-800/40 text-xs text-purple-300 flex items-center gap-2">
              🔄 Jackpot includes <span className="font-bold">£{(simResult.rolloverPence/100).toFixed(2)}</span> rollover from last unclaimed draw
            </div>
          )}
          <div className="flex gap-3 mb-4">
            {simResult.numbers.map(n => <div key={n} className="draw-ball">{n}</div>)}
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-[#0a0a0f] p-3">
              <p className="text-xs text-gray-500">Jackpot (40%)</p>
              <p className="text-lg font-bold text-purple-400">{formatPence(simResult.pools.jackpot)}</p>
            </div>
            <div className="rounded-xl bg-[#0a0a0f] p-3">
              <p className="text-xs text-gray-500">4-Match (35%)</p>
              <p className="text-lg font-bold text-cyan-400">{formatPence(simResult.pools.match4Pool)}</p>
            </div>
            <div className="rounded-xl bg-[#0a0a0f] p-3">
              <p className="text-xs text-gray-500">3-Match (25%)</p>
              <p className="text-lg font-bold text-emerald-400">{formatPence(simResult.pools.match3Pool)}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Draw history */}
      <Card>
        <h2 className="font-semibold text-white mb-4">Draw History</h2>
        {draws.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">No draws yet</p>
        ) : (
          <div className="space-y-3">
            {draws.map(draw => (
              <div key={draw.id} className="flex items-center justify-between p-3 rounded-xl border border-[#1e1e2e]">
                <div>
                  <p className="text-sm font-medium text-white">{formatMonth(draw.draw_month)}</p>
                  <div className="flex gap-1.5 mt-1">
                    {draw.winning_numbers.map((n: number) => (
                      <span key={n} className="w-6 h-6 rounded-full bg-purple-900/40 text-purple-300 text-xs flex items-center justify-center font-bold">{n}</span>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={draw.status === 'published' ? 'success' : draw.status === 'simulated' ? 'info' : 'warning'}>
                    {draw.status}
                  </Badge>
                  <p className="text-xs text-gray-500 mt-1">{formatPence(draw.total_pool_pence)}</p>
                  {draw.status === 'published' && (
                    <button onClick={() => sendDrawEmails(draw.id)}
                      disabled={sendingEmails === draw.id}
                      className="mt-2 flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 transition-colors disabled:opacity-50">
                      <Mail size={12} />
                      {sendingEmails === draw.id ? 'Sending...' : 'Send emails'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
