'use client'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, Badge, Input } from '@/components/ui/index'
import Button from '@/components/ui/Button'
import { formatPence } from '@/lib/utils'
import { Plus, Pencil, Trash2, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import type { Charity } from '@/types'

const emptyForm = { name: '', slug: '', description: '', category: '', image_url: '', website_url: '', is_featured: false }

export default function AdminCharitiesPage() {
  const [charities, setCharities] = useState<Charity[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  const fetchCharities = useCallback(async () => {
    const { data } = await supabase.from('charities').select('*').order('is_featured', { ascending: false })
    setCharities(data ?? [])
  }, [supabase])

  useEffect(() => { fetchCharities() }, [fetchCharities])

  function update(key: string, value: string | boolean) {
    setForm(p => ({ ...p, [key]: value }))
  }

  function startEdit(c: Charity) {
    setEditId(c.id)
    setForm({ name: c.name, slug: c.slug, description: c.description ?? '', category: c.category ?? '', image_url: c.image_url ?? '', website_url: c.website_url ?? '', is_featured: c.is_featured })
    setShowForm(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const payload = { ...form, slug: form.slug || form.name.toLowerCase().replace(/\s+/g, '-') }
    const { error } = editId
      ? await supabase.from('charities').update(payload).eq('id', editId)
      : await supabase.from('charities').insert(payload)
    if (error) toast.error(error.message)
    else { toast.success(editId ? 'Charity updated' : 'Charity added'); setShowForm(false); setEditId(null); setForm(emptyForm); fetchCharities() }
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this charity?')) return
    const { error } = await supabase.from('charities').update({ is_active: false }).eq('id', id)
    if (error) toast.error(error.message)
    else { toast.success('Charity deactivated'); fetchCharities() }
  }

  return (
    <div className="space-y-6 pt-16 lg:pt-0">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Charities</h1>
          <p className="text-gray-500 text-sm mt-1">{charities.length} charities listed</p>
        </div>
        <Button onClick={() => { setShowForm(true); setEditId(null); setForm(emptyForm) }}>
          <Plus size={16} /> Add Charity
        </Button>
      </div>

      {/* Form */}
      {showForm && (
        <Card className="border-purple-800/40">
          <h2 className="font-semibold text-white mb-4">{editId ? 'Edit Charity' : 'Add New Charity'}</h2>
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Name" value={form.name} onChange={e => update('name', e.target.value)} required />
            <Input label="Slug (auto-generated if empty)" value={form.slug} onChange={e => update('slug', e.target.value)} />
            <Input label="Category" value={form.category} onChange={e => update('category', e.target.value)} />
            <Input label="Image URL" value={form.image_url} onChange={e => update('image_url', e.target.value)} />
            <Input label="Website URL" value={form.website_url} onChange={e => update('website_url', e.target.value)} />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-300">Description</label>
              <textarea value={form.description} onChange={e => update('description', e.target.value)}
                className="w-full rounded-xl border border-[#1e1e2e] bg-[#0a0a0f] px-4 py-2.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none h-20" />
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <input type="checkbox" id="featured" checked={form.is_featured} onChange={e => update('is_featured', e.target.checked)} className="accent-purple-500" />
              <label htmlFor="featured" className="text-sm text-gray-300">Featured charity (shown on homepage)</label>
            </div>
            <div className="flex gap-3 sm:col-span-2">
              <Button variant="outline" type="button" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" loading={saving}>{editId ? 'Update' : 'Add Charity'}</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Charities list */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {charities.map(charity => (
          <Card key={charity.id} className="flex gap-4">
            <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={charity.image_url ?? ''} alt={charity.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-white truncate">{charity.name}</p>
                {charity.is_featured && <Star size={14} className="text-amber-400 shrink-0" />}
              </div>
              <p className="text-xs text-gray-500 mt-0.5">{charity.category}</p>
              <p className="text-xs text-emerald-400 mt-1">Raised: {formatPence(charity.total_raised)}</p>
              <Badge variant={charity.is_active ? 'success' : 'danger'} className="mt-1">{charity.is_active ? 'Active' : 'Inactive'}</Badge>
            </div>
            <div className="flex flex-col gap-1 shrink-0">
              <button onClick={() => startEdit(charity)} className="p-1.5 rounded-lg hover:bg-purple-900/30 text-gray-500 hover:text-purple-400 transition-colors">
                <Pencil size={14} />
              </button>
              <button onClick={() => handleDelete(charity.id)} className="p-1.5 rounded-lg hover:bg-red-900/30 text-gray-500 hover:text-red-400 transition-colors">
                <Trash2 size={14} />
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
