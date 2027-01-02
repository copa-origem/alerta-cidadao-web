import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from '@/components/ui/sonner'
import { VerifyEmailNotice } from '@/components/verify-email-notice'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'Alerta Cidadão',
  icons: {
    icon: 'https://cdn-icons-png.flaticon.com/512/63/63820.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={`font-sans antialiased`}>
        <VerifyEmailNotice />
        {children}
        <Toaster theme="light" position="top-center" richColors />
        <Analytics />
      </body>
    </html>
  )
}
