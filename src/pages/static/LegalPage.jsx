import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { FileWarning } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHero'
import { useRouteHandle } from '@/app/hooks'
import { LEGAL } from '@/content/legal'
import { useLocalize } from '@/i18n/useLocalize'
import { formatDate } from '@/lib/format'

/** Terms and privacy (requirements doc, section 5.11): readable column, side contents on desktop. */
export default function LegalPage() {
  const { t, i18n } = useTranslation()
  const localize = useLocalize()
  const { legal: docKey } = useRouteHandle()
  const doc = LEGAL[docKey]
  const other = docKey === 'terms' ? 'privacy' : 'terms'

  return (
    <>
      <PageHeader title={t(`pages.${docKey}`)} subtitle={t('legal.updated', { date: formatDate(doc.updated, i18n.language, { month: 'long' }) })} />
      <div className="container-site grid items-start gap-10 py-12 lg:grid-cols-[240px_1fr] lg:py-16">
        <nav aria-label={t('legal.contents')} className="lg:sticky lg:top-24">
          <p className="mb-3 text-sm font-bold tracking-wide text-subtle uppercase rtl:tracking-normal">{t('legal.contents')}</p>
          <ol className="flex flex-col gap-1 border-s border-line">
            {doc.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="-ms-px block border-s-2 border-transparent py-1.5 ps-4 text-muted hover:border-primary hover:text-primary">
                  {localize(s.title)}
                </a>
              </li>
            ))}
          </ol>
          <Link to={`/${other}`} className="mt-6 inline-block text-sm font-semibold text-primary hover:underline">
            {t(`pages.${other}`)}
          </Link>
        </nav>

        <article className="flex max-w-[760px] flex-col gap-10">
          <p className="flex items-start gap-3 rounded-xl bg-[#fff8e6] p-4 text-sm text-navy">
            <FileWarning className="mt-0.5 size-5 shrink-0" aria-hidden />
            {t('legal.draft')}
          </p>
          {doc.sections.map((s, i) => (
            <section key={s.id} id={s.id} data-reveal className="scroll-mt-24">
              <h2 className="text-2xl font-bold text-navy">
                {i + 1}. {localize(s.title)}
              </h2>
              {(s.body[i18n.language] ?? s.body.en).map((p) => (
                <p key={p.slice(0, 24)} className="mt-3 text-lg leading-relaxed text-muted">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </article>
      </div>
    </>
  )
}
