import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { CalendarCheck, Heart, LogOut, Menu, UserRound, X } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { Button } from '@/components/ui/Button'
import { Dropdown } from '@/components/ui/Dropdown'
import { MaskIcon } from '@/components/ui/MaskIcon'
import { usePreferences } from '@/store/preferences'
import { useSignOut } from '@/features/account/useSignOut'
import { useAuth } from '@/store/auth'
import { CURRENCIES, LANGUAGES } from '@/lib/config'
import { cn } from '@/lib/cn'
import globeIcon from '@/assets/icons/global.svg'
import arrowDownIcon from '@/assets/icons/arrow-down.svg'
import avatarPlaceholder from '@/assets/brand/avatar-placeholder.png'

const NAV_ITEMS = [
  { to: '/', key: 'home', end: true },
  { to: '/hotels', key: 'hotels' },
  { to: '/destinations', key: 'destinations' },
  { to: '/offers', key: 'offers' },
  { to: '/about', key: 'about' },
]

/** Sign-in link that brings the visitor back to the current page. */
function useLoginHref() {
  const { pathname, search } = useLocation()
  return pathname === '/' ? '/login' : `/login?redirect=${encodeURIComponent(pathname + search)}`
}

function useScrolled(threshold = 12) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])
  return scrolled
}

function LanguageMenu() {
  const { t } = useTranslation()
  const { lang, setLang } = usePreferences()
  return (
    <Dropdown
      label={t('nav.language')}
      trigger={
        <>
          <MaskIcon src={globeIcon} />
          <span className="text-lg capitalize">{lang === 'ar' ? 'ع' : 'En'}</span>
          <MaskIcon src={arrowDownIcon} />
        </>
      }
      items={LANGUAGES.map((l) => ({ key: l, label: t(`languages.${l}`), active: l === lang, onSelect: () => setLang(l) }))}
    />
  )
}

function CurrencyMenu() {
  const { t } = useTranslation()
  const { currency, setCurrency } = usePreferences()
  return (
    <Dropdown
      label={t('nav.currency')}
      trigger={
        <>
          <span className="text-lg">{currency}</span>
          <MaskIcon src={arrowDownIcon} />
        </>
      }
      items={Object.keys(CURRENCIES).map((c) => ({
        key: c,
        label: `${c} · ${t(`currencies.${c}`)}`,
        active: c === currency,
        onSelect: () => setCurrency(c),
      }))}
    />
  )
}

function useAccountItems() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const signOut = useSignOut()
  return [
    { key: 'bookings', label: t('account.bookings'), icon: <CalendarCheck className="size-5" />, onSelect: () => navigate('/account/bookings') },
    { key: 'favorites', label: t('account.favorites'), icon: <Heart className="size-5" />, onSelect: () => navigate('/account/favorites') },
    { key: 'profile', label: t('account.profile'), icon: <UserRound className="size-5" />, onSelect: () => navigate('/account/profile') },
    {
      key: 'signout',
      label: t('account.signOut'),
      icon: <LogOut className="size-5 rtl:-scale-x-100" />,
      danger: true,
      onSelect: () => signOut(),
    },
  ]
}

function Avatar({ user, size = 56 }) {
  return (
    <img
      src={user?.avatar || avatarPlaceholder}
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-full border border-primary object-cover"
      style={{ width: size, height: size }}
    />
  )
}

/**
 * Site header. `transparent` sits over a hero photo (white text) and turns white once the page scrolls.
 */
export function Header({ transparent = false }) {
  const { t } = useTranslation()
  const user = useAuth((s) => s.user)
  const accountItems = useAccountItems()
  const scrolled = useScrolled()
  const loginHref = useLoginHref()
  const [menuOpen, setMenuOpen] = useState(false)
  const onPhoto = transparent && !scrolled && !menuOpen

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  return (
    <header
      className={cn(
        'inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-200 print:hidden',
        transparent ? 'fixed' : 'sticky',
        onPhoto ? 'bg-transparent text-white' : 'bg-white text-navy',
        scrolled && 'shadow-card',
      )}
    >
      <div className={cn('container-site flex items-center justify-between transition-[padding]', scrolled ? 'py-3' : 'py-4 lg:pt-10 lg:pb-4')}>
        <Logo light={onPhoto} />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-10 text-lg">
            {NAV_ITEMS.map((item) => (
              <li key={item.key}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'relative leading-[1.2] after:absolute after:inset-x-0 after:-bottom-1.5 after:h-0.5 after:origin-center after:rounded-full after:bg-current after:transition-transform after:duration-300',
                      isActive ? 'font-bold after:scale-x-100' : 'font-normal after:scale-x-0 hover:after:scale-x-100',
                    )
                  }
                >
                  {t(`nav.${item.key}`)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-6 lg:flex">
          <LanguageMenu />
          <CurrencyMenu />
          <span aria-hidden className={cn('h-6 w-px', onPhoto ? 'bg-white/70' : 'bg-navy')} />
          {user ? (
            <Dropdown label={t('nav.account')} trigger={<Avatar user={user} />} items={accountItems} />
          ) : (
            <Button to={loginHref} variant={onPhoto ? 'outline-light' : 'outline'} size="md">
              {t('nav.signIn')}
            </Button>
          )}
        </div>

        <button
          type="button"
          className="grid size-11 place-items-center rounded-full lg:hidden"
          aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {menuOpen && <MobileMenu user={user} accountItems={accountItems} onClose={() => setMenuOpen(false)} />}
    </header>
  )
}

function MobileMenu({ user, accountItems, onClose }) {
  const loginHref = useLoginHref()
  const { t } = useTranslation()
  const { lang, setLang, currency, setCurrency } = usePreferences()

  return (
    <div className="fixed inset-x-0 top-20 bottom-0 overflow-y-auto border-t border-line bg-white text-navy lg:hidden">
      <nav aria-label="Main" className="container-site py-4">
        <ul className="divide-y divide-line">
          {NAV_ITEMS.map((item) => (
            <li key={item.key}>
              <NavLink
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) => cn('block py-4 text-lg', isActive && 'font-bold text-primary')}
              >
                {t(`nav.${item.key}`)}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="mobile-lang" className="text-sm text-muted">
              {t('nav.language')}
            </label>
            <select id="mobile-lang" value={lang} onChange={(e) => setLang(e.target.value)} className="mt-1 h-11 w-full rounded-lg border border-line bg-white px-3 text-base text-navy">
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {t(`languages.${l}`)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="mobile-currency" className="text-sm text-muted">
              {t('nav.currency')}
            </label>
            <select id="mobile-currency" value={currency} onChange={(e) => setCurrency(e.target.value)} className="mt-1 h-11 w-full rounded-lg border border-line bg-white px-3 text-base text-navy">
              {Object.keys(CURRENCIES).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 border-t border-line pt-6">
          {user ? (
            <>
              <div className="mb-4 flex items-center gap-3">
                <Avatar user={user} size={48} />
                <span className="font-bold">{user.name}</span>
              </div>
              <ul>
                {accountItems.map((item) => (
                  <li key={item.key}>
                    <button
                      type="button"
                      onClick={() => {
                        onClose()
                        item.onSelect()
                      }}
                      className={cn('flex w-full items-center gap-3 py-3 text-start text-lg', item.danger && 'text-danger')}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <Button to={loginHref} block size="lg" onClick={onClose}>
              {t('nav.signIn')}
            </Button>
          )}
        </div>
      </nav>
    </div>
  )
}
