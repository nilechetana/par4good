'use client'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, Input } from '@/components/ui/index'
import Button from '@/components/ui/Button'
import { getInitials } from '@/lib/utils'
import { User, Lock, Camera } from 'lucide-react'
import toast from 'react-hot-toast'
import type { Profile } from '@/types'

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [form, setForm] = useState({ full_name: '', handicap: '' })
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' })
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const supabase = createClient()

  const fetchProfile = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    if (data) {
      setProfile(data)
      setForm({ full_name: data.full_name ?? '', handicap: data.handicap?.toString() ?? '' })
    }
  }, [supabase])

  useEffect(() => { fetchProfile() }, [fetchProfile])

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault()
    setSavingProfile(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { error } = await supabase.from('profiles').update({
      full_name: form.full_name,
      handicap: form.handicap ? parseInt(form.handicap) : null,
      updated_at: new Date().toISOString(),
    }).eq('id', user.id)
    if (error) toast.error(error.message)
    else { toast.success('Profile updated!'); fetchProfile() }
    setSavingProfile(false)
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    if (passwords.new !== passwords.confirm) { toast.error('Passwords do not match'); return }
    if (passwords.new.length < 8) { toast.error('Password must be at least 8 characters'); return }
    setSavingPassword(true)
    const { error } = await supabase.auth.updateUser({ password: passwords.new })
    if (error) toast.error(error.message)
    else { toast.success('Password changed successfully!'); setPasswords({ current: '', new: '', confirm: '' }) }
    setSavingPassword(false)
  }

  async function handleAvatarUpload(file: File) {
    setUploadingAvatar(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const path = `avatars/${user.id}/${file.name}`
    const { error: uploadError } = await supabase.storage.from('avatars').upload(path, file, { upsert: true })
    if (uploadError) { toast.error('Upload failed'); setUploadingAvatar(false); return }
    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path)
    const { error } = await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id)
    if (error) toast.error(error.message)
    else { toast.success('Avatar updated!'); fetchProfile() }
    setUploadingAvatar(false)
  }

  return (
    <div className="space-y-6 pt-16 lg:pt-0">
      <div>
        <h1 className="text-2xl font-bold text-white">My Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your account details</p>
      </div>

      {/* Avatar */}
      <Card className="flex items-center gap-6">
        <div className="relative shrink-0">
          {profile?.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.avatar_url} alt="Avatar" className="w-20 h-20 rounded-full object-cover" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center text-white font-bold text-2xl">
              {getInitials(profile?.full_name ?? null)}
            </div>
          )}
          <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center cursor-pointer hover:bg-purple-500 transition-colors">
            <Camera size={14} className="text-white" />
            <input type="file" accept="image/*" className="hidden"
              onChange={e => { if (e.target.files?.[0]) handleAvatarUpload(e.target.files[0]) }} />
          </label>
        </div>
        <div>
          <p className="font-semibold text-white">{profile?.full_name || 'Your Name'}</p>
          <p className="text-sm text-gray-500">{profile?.email}</p>
          <p className="text-xs text-purple-400 mt-1 capitalize">{profile?.role}</p>
          {uploadingAvatar && <p className="text-xs text-cyan-400 mt-1">Uploading...</p>}
        </div>
      </Card>

      {/* Profile details */}
      <Card>
        <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
          <User size={18} className="text-purple-400" /> Personal Details
        </h2>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="John Smith"
            value={form.full_name}
            onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))}
            required
          />
          <Input
            label="Email Address"
            type="email"
            value={profile?.email ?? ''}
            disabled
            className="opacity-50 cursor-not-allowed"
          />
          <Input
            label="Golf Handicap (optional)"
            type="number"
            min={0}
            max={54}
            placeholder="e.g. 18"
            value={form.handicap}
            onChange={e => setForm(p => ({ ...p, handicap: e.target.value }))}
          />
          <Button type="submit" loading={savingProfile}>Save Changes</Button>
        </form>
      </Card>

      {/* Change password */}
      <Card>
        <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
          <Lock size={18} className="text-purple-400" /> Change Password
        </h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input
            label="New Password"
            type="password"
            placeholder="Min. 8 characters"
            value={passwords.new}
            onChange={e => setPasswords(p => ({ ...p, new: e.target.value }))}
            required
          />
          <Input
            label="Confirm New Password"
            type="password"
            placeholder="Repeat new password"
            value={passwords.confirm}
            onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))}
            required
          />
          <Button type="submit" loading={savingPassword} variant="secondary">Update Password</Button>
        </form>
      </Card>

      {/* Danger zone */}
      <Card className="border-red-900/30">
        <h2 className="font-semibold text-white mb-2">Danger Zone</h2>
        <p className="text-sm text-gray-500 mb-4">Cancelling your subscription will stop future draws and charity contributions.</p>
        <Button variant="danger" size="sm" onClick={() => toast.error('Please contact support to cancel your subscription.')}>
          Cancel Subscription
        </Button>
      </Card>
    </div>
  )
}
