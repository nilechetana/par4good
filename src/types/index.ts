export type UserRole = 'subscriber' | 'admin'
export type SubscriptionStatus = 'active' | 'inactive' | 'cancelled' | 'lapsed' | 'past_due'
export type SubscriptionPlan = 'monthly' | 'yearly'
export type DrawStatus = 'pending' | 'simulated' | 'published'
export type DrawType = 'random' | 'algorithmic'
export type MatchType = 'match5' | 'match4' | 'match3'
export type VerificationStatus = 'pending' | 'submitted' | 'approved' | 'rejected'
export type PaymentStatus = 'pending' | 'paid'

export interface Profile {
  id: string
  full_name: string | null
  email: string
  avatar_url: string | null
  role: UserRole
  handicap: number | null
  created_at: string
  updated_at: string
}

export interface Subscription {
  id: string
  user_id: string
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  plan: SubscriptionPlan
  status: SubscriptionStatus
  amount_pence: number
  charity_percentage: number
  current_period_start: string | null
  current_period_end: string | null
  cancelled_at: string | null
  created_at: string
  updated_at: string
}

export interface Charity {
  id: string
  name: string
  slug: string
  description: string | null
  long_description: string | null
  image_url: string | null
  website_url: string | null
  category: string | null
  is_featured: boolean
  is_active: boolean
  total_raised: number
  created_at: string
  updated_at: string
}

export interface CharityEvent {
  id: string
  charity_id: string
  title: string
  description: string | null
  event_date: string
  location: string | null
  created_at: string
}

export interface UserCharity {
  id: string
  user_id: string
  charity_id: string | null
  contribution_percentage: number
  charity?: Charity
}

export interface GolfScore {
  id: string
  user_id: string
  score: number
  played_date: string
  course_name: string | null
  created_at: string
  updated_at: string
}

export interface Draw {
  id: string
  draw_month: string
  status: DrawStatus
  draw_type: DrawType
  winning_numbers: number[]
  total_pool_pence: number
  jackpot_pool_pence: number
  match4_pool_pence: number
  match3_pool_pence: number
  jackpot_rollover_pence: number
  active_subscribers: number
  simulation_data: Record<string, unknown> | null
  published_at: string | null
  created_at: string
  updated_at: string
}

export interface DrawEntry {
  id: string
  draw_id: string
  user_id: string
  scores: number[]
  match_count: number
  is_winner: boolean
  created_at: string
  profile?: Profile
}

export interface Winner {
  id: string
  draw_id: string
  user_id: string
  match_type: MatchType
  prize_amount_pence: number
  verification_status: VerificationStatus
  proof_url: string | null
  proof_submitted_at: string | null
  payment_status: PaymentStatus
  paid_at: string | null
  admin_notes: string | null
  created_at: string
  updated_at: string
  profile?: Profile
  draw?: Draw
}

export interface CharityContribution {
  id: string
  user_id: string
  charity_id: string | null
  subscription_id: string | null
  amount_pence: number
  contribution_date: string
}

// Prize pool constants
export const PRIZE_POOL_SPLIT = {
  match5: 0.40,
  match4: 0.35,
  match3: 0.25,
} as const

export const SUBSCRIPTION_PRICES = {
  monthly: { pence: 1999, label: '£19.99/month' },
  yearly: { pence: 19999, label: '£199.99/year' },
} as const
