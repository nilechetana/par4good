'use client'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, Badge, Input } from '@/components/ui/index'
import Button from '@/components/ui/Button'
import { Pencil, X, Check, ChevronDown, ChevronUp, Target } from 'lucide-react'
import toast from 'react-hot-toast'
import type { Profile, GolfScore } from '@/types'

interface UserRow extends Profile {
  subscriptions: { plan: string; status: string; amount_pence: number; charity_percentage: number }[]
  golf_scores: GolfScore[]
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([])
  const [editUserId, setEditUserId] = useState<string | null>(null)
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ full_name: '', role: 'subscriber', handicap: '' })
  const [editScoreId, setEditScoreId] = useState<string | null>(null)
  const [editScoreVal, setEditScoreVal] = useState('')
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  const fetchUsers = useCallback(async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*, subscriptions(plan, status, amount_pence, charity_percentage), golf_scores(*)')
      .order('created_at', { ascending: false })
    setUsers((data as UserRow[]) ?? [])
  }, [supabase])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  function startEdit(user: UserRow) {
    setEditUserId(user.id)
    setEditForm({ full_name: user.full_name ?? '', role: user.role, handicap: user.handicap?.toString() ?? '' })
  }

  async function saveUser(userId: string) {
    setSaving(true)
    const { error } = await supabase.from('profiles').update({
      full_name: editForm.full_name,
      role: editForm.role,
      handicap: editForm.handicap ? parseInt(editForm.handicap) : null,
      updated_at: new Date().toISOString(),
    }).eq('id', userId)
    if (error) toast.error(error.message)
    else { toast.success('User updated'); setEditUserId(null); fetchUsers() }
    setSaving(false)
  }

  async function saveScore(scoreId: string) {
    const val = parseInt(editScoreVal)
    if (val < 1 || val > 45) { toast.error('Score must be 1–45'); return }
    setSaving(true)
    const { error } = await supabase.from('golf_scores').update({ score: val }).eq('id', scoreId)
    if (error) toast.error(error.message)
    else { toast.success('Score updated'); setEditScoreId(null); fetchUsers() }
    setSaving(false)
  }

  async function deleteScore(scoreId: string) {
    const { error } = await supabase.from('golf_scores').delete().eq('id', scoreId)
    if (error) toast.error(error.message)
    else { toast.success('Score deleted'); fetchUsers() }
  }

  return (
    <div className="space-y-6 pt-16 lg:pt-0">
      <div>
        <h1 className="text-2xl font-bold text-white">User Management</h1>
        <p className="text-gray-500 text-sm mt-1">{users.length} total users</p>
      </div>

      <div className="space-y-3">
        {users.map(user => {
          const sub = user.subscriptions?.[0]
          const isEditing = editUserId === user.id
          const isExpanded = expandedUserId === user.id

          return (
            <Card key={user.id} className="p-0 overflow-hidden">
              {/* User row */}
              <div className="flex items-center gap-3 p-4 flex-wrap">
                {/* Avatar */}
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {(user.full_name ?? user.email ?? '?')[0].toUpperCase()}
                </div>

                {isEditing ? (
                  /* Edit mode */
                  <div className="flex flex-wrap gap-3 flex-1 items-end">
                    <Input label="Name" value={editForm.full_name}
                      onChange={e => setEditForm(p => ({ ...p, full_name: e.target.value }))}
                      className="w-40" />
                    <Input label="Handicap" type="number" value={editForm.handicap}
                      onChange={e => setEditForm(p => ({ ...p, handicap: e.target.value }))}
                      className="w-24" />
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-gray-300">Role</label>
                      <select value={editForm.role} onChange={e => setEditForm(p => ({ ...p, role: e.target.value }))}
                        className="rounded-xl border border-[#1e1e2e] bg-[#0a0a0f] px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500">
                        <option value="subscriber">Subscriber</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    <div className="flex gap-2 mt-auto">
                      <Button size="sm" loading={saving} onClick={() => saveUser(user.id)}>
                        <Check size={14} /> Save
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditUserId(null)}>
                        <X size={14} />
                      </Button>
                    </div>
                  </div>
                ) : (
                  /* View mode */
                  <div className="flex-1 flex flex-wrap items-center gap-x-6 gap-y-1 min-w-0">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{user.full_name || '—'}</p>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    </div>
                    <Badge variant={user.role === 'admin' ? 'warning' : 'purple'}>{user.role}</Badge>
                    {sub ? (
                      <Badge variant={sub.status === 'active' ? 'success' : sub.status === 'cancelled' ? 'danger' : 'warning'}>
                        {sub.plan} · {sub.status}
                      </Badge>
                    ) : <span className="text-xs text-gray-600">No subscription</span>}
                    <span className="text-xs text-gray-500">{user.golf_scores?.length ?? 0}/5 scores</span>
                    {user.handicap != null && <span className="text-xs text-gray-500">HCP: {user.handicap}</span>}
                  </div>
                )}

                {/* Actions */}
                {!isEditing && (
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => startEdit(user)}
                      className="p-1.5 rounded-lg hover:bg-purple-900/30 text-gray-500 hover:text-purple-400 transition-colors">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => setExpandedUserId(isExpanded ? null : user.id)}
                      className="p-1.5 rounded-lg hover:bg-[#1e1e2e] text-gray-500 hover:text-white transition-colors">
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>
                )}
              </div>

              {/* Expanded: golf scores editor */}
              {isExpanded && (
                <div className="border-t border-[#1e1e2e] p-4 bg-[#0a0a0f]">
                  <p className="text-xs font-semibold text-gray-400 mb-3 flex items-center gap-1.5">
                    <Target size={12} /> Golf Scores
                  </p>
                  {!user.golf_scores || user.golf_scores.length === 0 ? (
                    <p className="text-xs text-gray-600">No scores recorded</p>
                  ) : (
                    <div className="space-y-2">
                      {user.golf_scores
                        .sort((a, b) => new Date(b.played_date).getTime() - new Date(a.played_date).getTime())
                        .map(score => (
                          <div key={score.id} className="flex items-center gap-3">
                            {editScoreId === score.id ? (
                              <>
                                <input type="number" min={1} max={45} value={editScoreVal}
                                  onChange={e => setEditScoreVal(e.target.value)}
                                  className="w-16 rounded-lg border border-purple-500 bg-[#0a0a0f] px-2 py-1 text-sm text-white focus:outline-none" />
                                <Button size="sm" loading={saving} onClick={() => saveScore(score.id)}>
                                  <Check size={12} />
                                </Button>
                                <Button size="sm" variant="ghost" onClick={() => setEditScoreId(null)}>
                                  <X size={12} />
                                </Button>
                              </>
                            ) : (
                              <>
                                <span className="w-8 h-8 rounded-full bg-purple-900/30 border border-purple-800/40 flex items-center justify-center text-purple-300 font-bold text-xs">
                                  {score.score}
                                </span>
                                <span className="text-xs text-gray-400">{score.played_date}</span>
                                {score.course_name && <span className="text-xs text-gray-600">{score.course_name}</span>}
                                <button onClick={() => { setEditScoreId(score.id); setEditScoreVal(String(score.score)) }}
                                  className="p-1 rounded hover:bg-purple-900/30 text-gray-600 hover:text-purple-400 transition-colors ml-auto">
                                  <Pencil size={12} />
                                </button>
                                <button onClick={() => deleteScore(score.id)}
                                  className="p-1 rounded hover:bg-red-900/30 text-gray-600 hover:text-red-400 transition-colors">
                                  <X size={12} />
                                </button>
                              </>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
