import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SectionTitle } from '@/components/shared/SectionTitle'
import { Code2, Briefcase, Languages, Palette } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

export async function TargetSectors() {
  const t = await getTranslations('homePage.targetSectors')

  const sectors = [
    {
      icon: Code2,
      title: t('techSector.title'),
      items: [
        t('techSector.webDevelopment'),
        t('techSector.dataAndAi'),
        t('techSector.cloudDevops'),
      ],
    },
    {
      icon: Briefcase,
      title: t('businessSector.title'),
      items: [
        t('businessSector.projectManagement'),
        t('businessSector.digitalMarketing'),
        t('businessSector.leadershipStrategy'),
      ],
    },
    {
      icon: Languages,
      title: t('languagesSector.title'),
      items: [
        t('languagesSector.businessEnglish'),
        t('languagesSector.publicSpeaking'),
        t('languagesSector.professionalWriting'),
      ],
    },
    {
      icon: Palette,
      title: t('designSector.title'),
      items: [
        t('designSector.uiUxDesign'),
        t('designSector.brandIdentity'),
        t('designSector.motionGraphics'),
      ],
    },
  ]

  return (
    <section className="py-20 bg-(--fcps-bg-soft)">
      <div className="container">
        <SectionTitle
          title={t('title')}
          subtitle={t('subtitle')}
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {sectors.map((sector, index) => {
            const Icon = sector.icon
            return (
              <Card
                key={sector.title}
                className="group cursor-default border-none bg-white shadow-(--fcps-shadow-card) transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardHeader className="text-center pb-2">
                  <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-(--fcps-bg-soft) text-(--fcps-primary) ring-1 ring-(--fcps-primary)/15 transition-all group-hover:scale-110 group-hover:bg-(--fcps-primary-dark) group-hover:text-(--fcps-accent)">
                    <Icon className="h-8 w-8" />
                  </div>
                  <CardTitle className="text-lg font-bold text-(--fcps-primary-dark)">
                    {sector.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {sector.items.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm text-(--fcps-gray-text)"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-(--fcps-accent)" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
