'use client'

import { signIn } from 'next-auth/react'
import { useState } from 'react'
import { FaGoogle } from 'react-icons/fa6'
import { Eye } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTranslations } from 'next-intl'

const DEMO_ENABLED = process.env.NEXT_PUBLIC_DEMO_MODE === 'true'

export default function SignInPage() {
  const [loadingProvider, setLoadingProvider] = useState<'google' | 'demo' | null>(null)
  const t = useTranslations('authPage')
  const isLoading = loadingProvider !== null

  const handleGoogleSignIn = async () => {
    setLoadingProvider('google')
    await signIn('google', { callbackUrl: '/dashboard' })
  }

  const handleDemoSignIn = async () => {
    setLoadingProvider('demo')
    await signIn('demo', { callbackUrl: '/dashboard' })
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-(--fcps-gray-light) px-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg border border-(--fcps-bg-soft) text-center animate-in fade-in zoom-in-95 duration-500">
        <div className="flex justify-center mb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white overflow-hidden border border-(--fcps-bg-soft) shadow-md">
            <img src="/images/logo.svg" alt="OFOQ Academy" width={64} height={64} className="object-contain" />
          </div>
        </div>
        
        <h1 className="text-2xl font-bold text-(--fcps-dark) mb-2">
          {t('welcomeBack')}
        </h1>
        <p className="text-(--fcps-gray-text) mb-8">
          {t('signInPrompt')}
        </p>

        {DEMO_ENABLED && (
          <div className="mb-4">
            <button
              onClick={handleDemoSignIn}
              disabled={isLoading}
              className={cn(
                'flex w-full items-center justify-center gap-2.5 rounded-lg bg-gradient-to-l from-[#142B45] to-[#286B91] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all',
                'hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-(--fcps-primary) focus:ring-offset-2',
                isLoading && 'opacity-70 cursor-not-allowed'
              )}
            >
              {loadingProvider === 'demo' ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                <>
                  <Eye className="h-4 w-4 text-[#F29D49]" />
                  <span>{t('tryDemoViewer')}</span>
                </>
              )}
            </button>
            <p className="mt-2 text-xs text-(--fcps-gray-text)">
              {t('demoViewerHint')}
            </p>
            <div className="my-5 flex items-center gap-3 text-xs text-gray-400">
              <span className="h-px flex-1 bg-gray-200" />
              <span>{t('orDivider')}</span>
              <span className="h-px flex-1 bg-gray-200" />
            </div>
          </div>
        )}

        <button
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          className={cn(
            "flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition-all",
            "hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-(--fcps-primary) focus:ring-offset-2",
            isLoading && "opacity-70 cursor-not-allowed"
          )}
        >
          {loadingProvider === 'google' ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-(--fcps-primary)" />
          ) : (
            <>
              <FaGoogle className="h-5 w-5 text-red-500" />
              <span>{t('continueWithGoogle')}</span>
            </>
          )}
        </button>
        
        <div className="mt-8 text-xs text-gray-400">
          {t('adminsOnly')}
        </div>
      </div>
    </div>
  )
}

