import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Logo, QeematechMark } from '@/components/brand/Logo'
import { CONTACT } from '@/lib/config'
import locationIcon from '@/assets/icons/location.svg'
import clockIcon from '@/assets/icons/clock.svg'
import mailIcon from '@/assets/icons/mail.svg'

const SERVICES = [
  { to: '/hotels', key: 'hotels' },
  { to: '/destinations', key: 'destinations' },
  { to: '/offers', key: 'offers' },
  { to: '/contact', key: 'contact' },
]

const YEAR = new Date().getFullYear()

const ABOUT = [
  { to: '/about', key: 'aboutStayora' },
  { to: '/about#how-we-work', key: 'howWeWork' },
  { to: '/contact#faq', key: 'faq' },
  { to: '/terms', key: 'terms' },
]

function LinkColumn({ title, links }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-xl leading-[1.2] font-bold text-white">{title}</h2>
      <ul className="flex flex-col gap-3 text-base text-surface">
        {links.map((l) => (
          <li key={l.key}>
            <Link to={l.to} className="leading-[1.2] hover:text-white hover:underline underline-offset-4">
              {t(`footer.${l.key}`)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ContactRow({ icon, iconSize, children }) {
  return (
    <li className="flex items-center gap-2">
      <img src={icon} alt="" width={iconSize[0]} height={iconSize[1]} className="shrink-0" />
      <span className="leading-[1.2]">{children}</span>
    </li>
  )
}

export function Footer() {
  const { t, i18n } = useTranslation()

  return (
    <footer className="bg-navy text-surface print:hidden">
      <div className="container-site grid gap-10 pt-10 pb-8 sm:grid-cols-2 lg:grid-cols-[251px_200px_200px_269px] lg:justify-between">
        <div className="flex flex-col gap-5">
          <Logo light className="self-start" />
          <p className="text-base leading-[1.2] text-line-strong">{t('footer.tagline')}</p>
        </div>

        <LinkColumn title={t('footer.services')} links={SERVICES} />
        <LinkColumn title={t('footer.about')} links={ABOUT} />

        <div className="flex flex-col gap-5">
          <h2 className="text-xl leading-[1.2] font-bold text-white">{t('footer.contactInfo')}</h2>
          <ul className="flex flex-col gap-3 text-base">
            {CONTACT.address && (
              <ContactRow icon={locationIcon} iconSize={[15, 20]}>
                {CONTACT.address[i18n.language] ?? CONTACT.address.en}
              </ContactRow>
            )}
            <ContactRow icon={clockIcon} iconSize={[20, 20]}>
              {t('footer.hours', { hours: CONTACT.hours[i18n.language] ?? CONTACT.hours.en })}
            </ContactRow>
            <ContactRow icon={mailIcon} iconSize={[20, 20]}>
              <a href={`mailto:${CONTACT.email}`} dir="ltr" className="hover:text-white hover:underline underline-offset-4">
                {CONTACT.email}
              </a>
            </ContactRow>
          </ul>
        </div>
      </div>

      <div className="border-t border-white">
        <div className="container-site flex min-h-15 flex-wrap items-center justify-center gap-3 py-3 text-center font-display text-base text-white sm:text-lg">
          <span>{t('footer.copyright', { year: YEAR })}</span>
          <span className="flex items-center gap-2">
            <span aria-hidden className="hidden sm:inline">|</span>
            {t('footer.by')}
            <QeematechMark />
          </span>
        </div>
      </div>
    </footer>
  )
}
