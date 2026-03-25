import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = 'Par4Good <noreply@par4good.com>'
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

// ── Draw Results Email ────────────────────────────────────────
export async function sendDrawResultEmail({
  to, name, drawMonth, winningNumbers, userScores, matchCount, prizeAmount,
}: {
  to: string; name: string; drawMonth: string
  winningNumbers: number[]; userScores: number[]
  matchCount: number; prizeAmount?: number
}) {
  const isWinner = matchCount >= 3
  const subject = isWinner
    ? `🏆 You won £${((prizeAmount ?? 0) / 100).toFixed(2)} in the ${drawMonth} draw!`
    : `${drawMonth} draw results — ${matchCount} match${matchCount !== 1 ? 'es' : ''}`

  const numberBalls = winningNumbers.map(n => {
    const matched = userScores.includes(n)
    const bg = matched ? 'linear-gradient(135deg,#06b6d4,#0891b2)' : 'linear-gradient(135deg,#7c3aed,#a855f7)'
    return `<span style="width:40px;height:40px;border-radius:50%;background:${bg};display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;color:white;margin:2px;">${n}</span>`
  }).join('')

  await resend.emails.send({
    from: FROM, to, subject,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;background:#0a0a0f;color:#f0f0f5;padding:32px;border-radius:16px;">
        <div style="text-align:center;margin-bottom:24px;">
          <span style="background:linear-gradient(135deg,#7c3aed,#06b6d4);padding:8px 16px;border-radius:8px;font-weight:900;font-size:18px;color:white;">Par4Good</span>
        </div>
        <h1 style="font-size:22px;font-weight:800;margin-bottom:8px;">${isWinner ? '🎉 Congratulations!' : `${drawMonth} Draw Results`}</h1>
        <p style="color:#9ca3af;margin-bottom:24px;">Hi ${name}, here are your results for the ${drawMonth} draw.</p>
        <div style="background:#12121a;border:1px solid #1e1e2e;border-radius:12px;padding:20px;margin-bottom:20px;">
          <p style="font-size:12px;color:#6b7280;margin-bottom:12px;">Winning Numbers</p>
          <div style="display:flex;gap:4px;flex-wrap:wrap;">${numberBalls}</div>
          <p style="font-size:12px;color:#6b7280;margin-top:12px;">Your scores: ${userScores.join(', ')}</p>
          <p style="font-size:14px;color:#a855f7;font-weight:600;margin-top:8px;">${matchCount} match${matchCount !== 1 ? 'es' : ''}</p>
        </div>
        ${isWinner ? `
          <div style="background:rgba(124,58,237,0.15);border:1px solid rgba(124,58,237,0.4);border-radius:12px;padding:20px;margin-bottom:20px;text-align:center;">
            <p style="font-size:28px;font-weight:900;color:#10b981;">£${((prizeAmount ?? 0) / 100).toFixed(2)}</p>
            <p style="color:#9ca3af;font-size:14px;">Log in to submit your verification proof.</p>
          </div>
          <a href="${APP_URL}/dashboard/winnings" style="display:block;text-align:center;background:linear-gradient(135deg,#7c3aed,#a855f7);color:white;padding:14px;border-radius:12px;font-weight:700;text-decoration:none;">Submit Verification Proof →</a>
        ` : `
          <p style="color:#6b7280;font-size:14px;text-align:center;">Better luck next month! Keep entering your scores.</p>
          <a href="${APP_URL}/dashboard/scores" style="display:block;text-align:center;background:#1e1e2e;color:#a855f7;padding:14px;border-radius:12px;font-weight:700;text-decoration:none;margin-top:16px;">Update My Scores →</a>
        `}
        <p style="color:#374151;font-size:11px;text-align:center;margin-top:24px;">Par4Good · Golf that gives back</p>
      </div>
    `,
  })
}

// ── Winner Approved Email ─────────────────────────────────────
export async function sendWinnerApprovedEmail({
  to, name, prizeAmount,
}: {
  to: string; name: string; prizeAmount: number
}) {
  await resend.emails.send({
    from: FROM, to,
    subject: `✅ Your prize of £${(prizeAmount / 100).toFixed(2)} has been approved!`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;background:#0a0a0f;color:#f0f0f5;padding:32px;border-radius:16px;">
        <h1 style="font-size:22px;font-weight:800;">✅ Prize Approved!</h1>
        <p style="color:#9ca3af;">Hi ${name}, your verification has been approved.</p>
        <div style="background:#12121a;border:1px solid #1e1e2e;border-radius:12px;padding:20px;margin:20px 0;text-align:center;">
          <p style="font-size:32px;font-weight:900;color:#10b981;">£${(prizeAmount / 100).toFixed(2)}</p>
          <p style="color:#6b7280;font-size:14px;">Payment will arrive within 3–5 business days.</p>
        </div>
        <a href="${APP_URL}/dashboard/winnings" style="display:block;text-align:center;background:linear-gradient(135deg,#7c3aed,#a855f7);color:white;padding:14px;border-radius:12px;font-weight:700;text-decoration:none;">View My Winnings →</a>
        <p style="color:#374151;font-size:11px;text-align:center;margin-top:24px;">Par4Good · Golf that gives back</p>
      </div>
    `,
  })
}

// ── Subscription Confirmation Email ──────────────────────────
export async function sendSubscriptionConfirmEmail({
  to, name, plan, amount,
}: {
  to: string; name: string; plan: string; amount: number
}) {
  await resend.emails.send({
    from: FROM, to,
    subject: `Welcome to Par4Good! Your ${plan} subscription is active 🎉`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;background:#0a0a0f;color:#f0f0f5;padding:32px;border-radius:16px;">
        <div style="text-align:center;margin-bottom:24px;">
          <span style="background:linear-gradient(135deg,#7c3aed,#06b6d4);padding:8px 16px;border-radius:8px;font-weight:900;font-size:18px;color:white;">Par4Good</span>
        </div>
        <h1 style="font-size:22px;font-weight:800;">Welcome, ${name}! 🏌️</h1>
        <p style="color:#9ca3af;">Your ${plan} subscription (£${(amount / 100).toFixed(2)}) is now active. You're entered into the next monthly draw!</p>
        <div style="background:#12121a;border:1px solid #1e1e2e;border-radius:12px;padding:20px;margin:20px 0;">
          <p style="font-weight:700;color:white;margin-bottom:12px;">Next steps:</p>
          <ul style="color:#9ca3af;font-size:14px;line-height:2;padding-left:16px;">
            <li>Enter your last 5 Stableford scores</li>
            <li>Choose your charity</li>
            <li>Wait for the monthly draw!</li>
          </ul>
        </div>
        <a href="${APP_URL}/dashboard" style="display:block;text-align:center;background:linear-gradient(135deg,#7c3aed,#a855f7);color:white;padding:14px;border-radius:12px;font-weight:700;text-decoration:none;">Go to Dashboard →</a>
        <p style="color:#374151;font-size:11px;text-align:center;margin-top:24px;">Par4Good · Golf that gives back</p>
      </div>
    `,
  })
}
