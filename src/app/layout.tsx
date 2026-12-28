import type { Metadata } from 'next'
import { Cairo } from 'next/font/google'
import './globals.css'
import { ConditionalHeader, ConditionalFooter,ConditionalChatBot } from '@/components/layout/ConditionalLayout'
import { SessionProvider } from '@/components/providers/SessionProvider'
import { PostHogIdentifier } from '@/components/providers/PostHogIdentifier'
import { ScrollToTop } from '@/components/shared/ScrollToTop'
import { Toaster } from 'sonner'
import { NextIntlClientProvider } from 'next-intl'

const cairo = Cairo({
  subsets: ['arabic'],
  variable: '--font-cairo',
  weight: ['400', '500', '600', '700', '800'],
})

export const metadata: Metadata = {
  title: {
    default: 'أكاديمية أُفُق | OFOQ Academy',
    template: '%s | OFOQ Academy',
  },
  description: 'وسّع معرفتك، واصنع مستقبلك — Expand Your Knowledge. Shape Your Future.',
}

import { postsService } from '@/lib/services/posts.service'

import { Footer } from '@/components/layout/Footer'

import { getLocale } from 'next-intl/server'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [programs, centers] = await Promise.all([
    postsService.getPosts('program', true),
    postsService.getPosts('center', true)
  ])
  
  const locale = await getLocale()
  const direction = locale === 'ar' ? 'rtl' : 'ltr'

  return (
    <html lang={locale} dir={direction} className={cairo.variable} suppressHydrationWarning data-scroll-behavior="smooth">
      <body className="bg-white text-[#333] antialiased" style={{ fontFamily: 'var(--font-cairo), sans-serif' }}>
        <NextIntlClientProvider>         
        <SessionProvider>
          <PostHogIdentifier />
          <ConditionalHeader programs={programs} centers={centers} />
          <main className="min-h-screen">{children}</main>
          <ConditionalFooter>
            <Footer />
          </ConditionalFooter>
          <ScrollToTop />
          <Toaster richColors position="top-center" dir={direction} />
          <ConditionalChatBot />
        </SessionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
