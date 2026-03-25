'use client'
import { cn } from '@/lib/utils'
import { type InputHTMLAttributes, forwardRef } from 'react'

// ── Card ──────────────────────────────────────────────────────
export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-2xl border border-[#1e1e2e] bg-[#12121a] p-6', className)}
      {...props}
    >
      {children}
    </div>
  )
}

// ── Badge ─────────────────────────────────────────────────────
type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple'
export function Badge({ variant = 'default', className, children }: {
  variant?: BadgeVariant
  className?: string
  children: React.ReactNode
}) {
  const variants: Record<BadgeVariant, string> = {
    default: 'bg-gray-800 text-gray-300',
    success: 'bg-emerald-900/40 text-emerald-400 border border-emerald-800',
    warning: 'bg-amber-900/40 text-amber-400 border border-amber-800',
    danger: 'bg-red-900/40 text-red-400 border border-red-800',
    info: 'bg-cyan-900/40 text-cyan-400 border border-cyan-800',
    purple: 'bg-purple-900/40 text-purple-400 border border-purple-800',
  }
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', variants[variant], className)}>
      {children}
    </span>
  )
}

// ── Input ─────────────────────────────────────────────────────
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-gray-300">{label}</label>}
      <input
        ref={ref}
        className={cn(
          'w-full rounded-xl border border-[#1e1e2e] bg-[#0a0a0f] px-4 py-2.5 text-sm text-white placeholder:text-gray-600',
          'focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all',
          error && 'border-red-500 focus:ring-red-500',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
)
Input.displayName = 'Input'

// ── StatCard ──────────────────────────────────────────────────
export function StatCard({ label, value, sub, icon, color = 'purple' }: {
  label: string
  value: string | number
  sub?: string
  icon?: React.ReactNode
  color?: 'purple' | 'cyan' | 'emerald' | 'amber'
}) {
  const colors = {
    purple: 'from-purple-600/20 to-purple-900/10 border-purple-800/30',
    cyan: 'from-cyan-600/20 to-cyan-900/10 border-cyan-800/30',
    emerald: 'from-emerald-600/20 to-emerald-900/10 border-emerald-800/30',
    amber: 'from-amber-600/20 to-amber-900/10 border-amber-800/30',
  }
  return (
    <div className={cn('rounded-2xl border bg-gradient-to-br p-6', colors[color])}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-400">{label}</p>
          <p className="mt-1 text-2xl font-bold text-white">{value}</p>
          {sub && <p className="mt-1 text-xs text-gray-500">{sub}</p>}
        </div>
        {icon && <div className="text-2xl opacity-60">{icon}</div>}
      </div>
    </div>
  )
}
