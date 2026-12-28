'use client'

import { useCountUp } from '@/hooks/useCountUp'
import {
  Users,
  BookOpen,
  Award,
  Sparkles,
  Activity,
  Heart,
  Star,
  Briefcase,
  Globe,
  GraduationCap,
} from 'lucide-react'
import { formatSiteNumber } from '@/lib/date-format'
import { useTranslations } from 'next-intl'

export interface StatCounterItem {
  key: string
  label: string
  value: number
  icon?: string | null
}

interface StatsCounterProps {
  stats: StatCounterItem[]
}

const ICON_MAP: Record<string, React.ElementType> = {
  Users,
  BookOpen,
  Award,
  Sparkles,
  Activity,
  Heart,
  Star,
  Briefcase,
  Globe,
  GraduationCap,
}

const FALLBACK_ICONS: React.ElementType[] = [BookOpen, GraduationCap, Users, Award]

function StatItem({ target, label, icon: Icon }: { target: number; label: string; icon: React.ElementType }) {
  const { count, ref } = useCountUp(target)

  return (
    <div ref={ref} className="text-center group">
      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white/10 ring-1 ring-[#F29D49]/35 transition-transform group-hover:scale-110">
        <Icon className="h-7 w-7 text-[#F29D49]" />
      </div>
      <div className="text-5xl font-black text-white mb-2 tabular-nums">
        {formatSiteNumber(count)}
      </div>
      <div className="text-lg text-white/85 mt-2">
        {label}
      </div>
    </div>
  )
}

export function StatsCounter({ stats }: StatsCounterProps) {
  const t = useTranslations('homePage.statsCounter')

  const defaultItems: StatCounterItem[] = [
    { key: 'courses', label: t('courses'), value: 85, icon: 'BookOpen' },
    { key: 'graduates', label: t('graduates'), value: 6500, icon: 'GraduationCap' },
    { key: 'instructors', label: t('instructors'), value: 45, icon: 'Users' },
    { key: 'workshops', label: t('workshops'), value: 320, icon: 'Award' },
  ]

  const items = stats.length > 0 ? stats : defaultItems

  return (
    <section className="py-20 bg-gradient-to-l from-[#142B45] via-[#1E4A6E] to-[#286B91] relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute inset-0">
        <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#F29D49]/10" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-white/5" />
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />
      </div>

      <div className="container relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">{t('title')}</h2>
          <div className="mx-auto h-1 w-20 rounded-full bg-[#F29D49]" />
        </div>

        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {items.map((item, idx) => {
            const Icon = (item.icon && ICON_MAP[item.icon]) || FALLBACK_ICONS[idx % FALLBACK_ICONS.length]
            return <StatItem key={item.key} target={item.value} label={item.label} icon={Icon} />
          })}
        </div>
      </div>
    </section>
  )
}
