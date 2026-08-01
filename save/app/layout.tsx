import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Heebo } from 'next/font/google'
import './globals.css'

const heebo = Heebo({
  subsets: ['hebrew', 'latin'],
  variable: '--font-heebo',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Save – חוסכים חכם, חיים טוב יותר',
  description:
    'האפליקציה שמנהלת את כל ההוצאות שלך וחוסכת לך אלפי שקלים. בדיקת חיסכון חינם, ללא צורך בכרטיס אשראי.',
}

export const viewport: Viewport = {
  themeColor: '#0d1b30',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="he" dir="rtl" className={`${heebo.variable} bg-navy`}>
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
