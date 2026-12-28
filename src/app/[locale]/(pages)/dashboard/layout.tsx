import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { Sidebar } from '@/components/dashboard/Sidebar'
import { UserMenu } from '@/components/dashboard/UserMenu'
import { Toaster } from 'sonner'
import { usersService } from '@/lib/services/users.service'
import { getLocale, getTranslations } from 'next-intl/server'
import { Eye } from 'lucide-react'

export const metadata = { title: 'لوحة التحكم' }

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [session, locale, t] = await Promise.all([
    getServerSession(authOptions),
    getLocale(),
    getTranslations('dashboardNav'),
  ])

  const isDemo = Boolean(session?.user?.isDemo)

  // Resolve name & avatar from DB first; fall back to session values on failure.
  let resolvedName: string | null = session?.user?.name ?? null
  let resolvedImage: string | null = session?.user?.image ?? null

  if (session?.user?.id && !isDemo) {
    try {
      const dbUser = await usersService.getUserById(session.user.id)
      if (dbUser) {
        resolvedName = dbUser.name ?? resolvedName
        resolvedImage = dbUser.avatarUrl ?? resolvedImage
      }
    } catch {
      // DB unavailable — keep session values as fallback
    }
  }

  const user = {
    name: isDemo ? t('demoViewerLabel') : resolvedName,
    image: resolvedImage,
    email: session?.user?.email ?? null,
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 bg-(--fcps-gray-light)">
        {/* Dashboard Header */}
        <header className="sticky top-0 z-40 border-b bg-white px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold text-(--fcps-dark)">{t('headerTitle')}</h1>
            <UserMenu user={user} />
          </div>
        </header>
        {isDemo && (
          <div className="flex items-center gap-2 border-b border-amber-200 bg-amber-50 px-8 py-2.5 text-xs font-medium text-amber-900">
            <Eye className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{t('demoBanner')}</span>
          </div>
        )}
        {/* Dashboard Content */}
        <div className="p-8">
          {children}
        </div>
        <Toaster richColors position="top-center" dir={locale === 'ar' ? 'rtl' : 'ltr'} />
      </div>
    </div>
  )
}
