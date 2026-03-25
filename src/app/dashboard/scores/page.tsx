'use client'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, Input, Badge } from '@/components/ui/index'
import Button from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'
import { Target, Pencil, Trash2, Plus, Info } from 'lucide-react'
import toast from 'react-hot-toast'
import type { GolfScore } from '@/types'

export default function ScoresPage() {
  const [scores, setScores] = useState<GolfScore[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ score: '', played_date: '', course_name: '' })

  const supabase = createClient()

  const fetchScores = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('golf_scores')
      .select('*')
      .eq('user_id', user.id)
      .order('played_date', { ascending: false })
    setScores(data ?? [])
    setLoading(false)
  }, [supabase])

  useEffect(() => { fetchScores() }, [fetchScores])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const scoreNum = parseInt(form.score)
    if (scoreNum < 1 || scoreNum > 45) {
      toast.error('Score must be between 1 and 45')
      return
    }
    setSubmitting(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (editId) {
      const { error } = await supabase.from('golf_scores').update({
        score: scoreNum,
        played_date: form.played_date,
        course_name: form.course_name || null,
      }).eq('id', editId)
      if (error) toast.error(error.message)
      else { toast.success('Score updated'); setEditId(null) }
    } else {
      const { error } = await supabase.from('golf_scores').insert({
        user_id: user.id,
        score: scoreNum,
        played_date: form.played_date,
        course_name: form.course_name || null,
      })
      if (error) toast.error(error.message)
      else toast.success('Score added! Oldest score removed if you had 5.')
    }

    setForm({ score: '', played_date: '', course_name: '' })
    setSubmitting(false)
    fetchScores()
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from('golf_scores').delete().eq('id', id)
    if (error) toast.error(error.message)
    else { toast.success('Score deleted'); fetchScores() }
  }

  function startEdit(score: GolfScore) {
    setEditId(score.id)
    setForm({ score: String(score.score), played_date: score.played_date, course_name: score.course_name ?? '' })
  }

  return (
    <div className="space-y-6 pt-16 lg:pt-0">
      <div>
        <h1 className="text-2xl font-bold text-white">My Scores</h1>
        <p className="text-gray-500 text-sm mt-1">Track your last 5 Stableford scores</p>
      </div>

      {/* Info banner */}
      <div className="rounded-xl border border-cyan-800/30 bg-cyan-900/10 p-4 flex gap-3">
        <Info className="text-cyan-400 shrink-0 mt-0.5" size={18} />
        <p className="text-sm text-cyan-300">
          Only your latest 5 scores are kept. Adding a 6th automatically removes the oldest. Scores range from 1–45 (Stableford format).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add/Edit form */}
        <Card>
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Plus size={18} className="text-purple-400" />
            {editId ? 'Edit Score' : 'Add New Score'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Stableford Score (1–45)"
              type="number"
              min={1}
              max={45}
              placeholder="e.g. 32"
              value={form.score}
              onChange={e => setForm(p => ({ ...p, score: e.target.value }))}
              required
            />
            <Input
              label="Date Played"
              type="date"
              value={form.played_date}
              onChange={e => setForm(p => ({ ...p, played_date: e.target.value }))}
              required
            />
            <Input
              label="Course Name (optional)"
              placeholder="e.g. St Andrews Links"
              value={form.course_name}
              onChange={e => setForm(p => ({ ...p, course_name: e.target.value }))}
            />
            <div className="flex gap-3">
              {editId && (
                <Button variant="outline" type="button" onClick={() => { setEditId(null); setForm({ score: '', played_date: '', course_name: '' }) }}>
                  Cancel
                </Button>
              )}
              <Button type="submit" loading={submitting} className="flex-1">
                {editId ? 'Update Score' : 'Add Score'}
              </Button>
            </div>
          </form>
        </Card>

        {/* Scores list */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Score History</h2>
            <Badge variant={scores.length >= 5 ? 'success' : 'warning'}>{scores.length}/5 scores</Badge>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-14 rounded-xl bg-[#1e1e2e] animate-pulse" />)}
            </div>
          ) : scores.length === 0 ? (
            <div className="text-center py-10">
              <Target className="text-gray-600 mx-auto mb-3" size={40} />
              <p className="text-gray-500 text-sm">No scores yet. Add your first score!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {scores.map((score, i) => (
                <div key={score.id} className="flex items-center gap-3 p-3 rounded-xl border border-[#1e1e2e] hover:border-purple-800/40 transition-all group">
                  <span className="text-xs text-gray-600 w-4 shrink-0">{i + 1}</span>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600/30 to-purple-900/30 border border-purple-800/40 flex items-center justify-center shrink-0">
                    <span className="text-purple-300 font-bold text-sm">{score.score}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white font-medium truncate">{score.course_name || 'Golf Course'}</p>
                    <p className="text-xs text-gray-500">{formatDate(score.played_date)}</p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => startEdit(score)} className="p-1.5 rounded-lg hover:bg-purple-900/30 text-gray-500 hover:text-purple-400 transition-colors">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => handleDelete(score.id)} className="p-1.5 rounded-lg hover:bg-red-900/30 text-gray-500 hover:text-red-400 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
