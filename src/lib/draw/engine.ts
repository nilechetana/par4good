import { PRIZE_POOL_SPLIT } from '@/types'

// Generate 5 unique random numbers between 1-45
export function generateRandomDraw(): number[] {
  const numbers = new Set<number>()
  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 45) + 1)
  }
  return Array.from(numbers).sort((a, b) => a - b)
}

// Algorithmic draw — weighted by frequency of user scores
export function generateAlgorithmicDraw(
  allScores: number[],
  mode: 'most_frequent' | 'least_frequent' = 'most_frequent'
): number[] {
  // Count frequency of each score 1-45
  const freq: Record<number, number> = {}
  for (let i = 1; i <= 45; i++) freq[i] = 0
  allScores.forEach(s => { if (s >= 1 && s <= 45) freq[s]++ })

  const sorted = Object.entries(freq)
    .map(([score, count]) => ({ score: parseInt(score), count }))
    .sort((a, b) => mode === 'most_frequent' ? b.count - a.count : a.count - b.count)

  // Pick top 5 by weight, with tie-breaking randomness
  const selected: number[] = []
  const pool = sorted.slice(0, 15) // top 15 candidates

  while (selected.length < 5 && pool.length > 0) {
    const totalWeight = pool.reduce((sum, p) => sum + Math.max(p.count, 1), 0)
    let rand = Math.random() * totalWeight
    for (let i = 0; i < pool.length; i++) {
      rand -= Math.max(pool[i].count, 1)
      if (rand <= 0) {
        selected.push(pool[i].score)
        pool.splice(i, 1)
        break
      }
    }
  }

  // Fill remaining with random if needed
  while (selected.length < 5) {
    const n = Math.floor(Math.random() * 45) + 1
    if (!selected.includes(n)) selected.push(n)
  }

  return selected.sort((a, b) => a - b)
}

// Count how many of a user's scores match the winning numbers
export function countMatches(userScores: number[], winningNumbers: number[]): number {
  return userScores.filter(s => winningNumbers.includes(s)).length
}

// Determine match type from count
export function getMatchType(matchCount: number): 'match5' | 'match4' | 'match3' | null {
  if (matchCount >= 5) return 'match5'
  if (matchCount === 4) return 'match4'
  if (matchCount === 3) return 'match3'
  return null
}

// Calculate prize pools from total subscription revenue
export function calculatePrizePools(
  activeSubscribers: number,
  monthlyAmountPence: number = 1999,
  charityPercentageAvg: number = 10,
  rolloverPence: number = 0
) {
  const totalRevenue = activeSubscribers * monthlyAmountPence
  const charityPortion = Math.floor(totalRevenue * (charityPercentageAvg / 100))
  const prizeRevenue = totalRevenue - charityPortion

  // 50% of remaining goes to prize pool
  const prizePool = Math.floor(prizeRevenue * 0.5)

  const jackpot = Math.floor(prizePool * PRIZE_POOL_SPLIT.match5) + rolloverPence
  const match4Pool = Math.floor(prizePool * PRIZE_POOL_SPLIT.match4)
  const match3Pool = Math.floor(prizePool * PRIZE_POOL_SPLIT.match3)

  return {
    totalPool: prizePool,
    jackpot,
    match4Pool,
    match3Pool,
    charityTotal: charityPortion,
  }
}

// Split prize equally among multiple winners
export function splitPrize(poolPence: number, winnerCount: number): number {
  if (winnerCount === 0) return 0
  return Math.floor(poolPence / winnerCount)
}

export function penceToPounds(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`
}
