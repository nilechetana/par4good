import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Par4Good — Golf. Win. Give.',
  description: 'Subscribe, track your golf scores, win monthly prizes, and support the charities you love.',
  keywords: ['golf', 'charity', 'subscription', 'prize draw', 'stableford'],
  openGraph: {
    title: 'Par4Good — Golf. Win. Give.',
    description: 'The golf platform that gives back. Play, win, and change lives.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#12121a',
              color: '#f0f0f5',
              border: '1px solid #1e1e2e',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#12121a' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#12121a' } },
          }}
        />
      </body>
    </html>
  )
}
