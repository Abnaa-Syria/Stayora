import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import { CalendarCheck, Heart, LogOut, UserRound } from 'lucide-react'
import avatarPlaceholder from '@/assets/brand/avatar-placeholder.png'
import { useSignOut } from '@/features/account/useSignOut'
import { useAuth } from '@/store/auth'
import { cn } from '@/lib/cn'

const LINKS = [
  { to: '/account/bookings', key: 'bookings', icon: CalendarCheck },
  { to: '/account/favorites', key: 'favorites', icon: Heart },
  { to: '/account/profile', key: 'profile', icon: UserRound },
]

/** My bookings, favorites and profile: a side menu on desktop, scrolling tabs on phones (requirements doc, section 5.4). */
export function AccountLayout() {
  const { t } = useTranslation()
  const user = useAuth((s) => s.user)
  const signOut = useSignOut()
  const { pathname } = useLocation()
  const navRef = useRef(null)

  // On phones the menu is a scrolling strip: keep the current page's tab in view.
  useEffect(() => {
    navRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [pathname])

  return (
    <div className="container-site grid items-start gap-6 pt-8 pb-16 lg:grid-cols-[260px_1fr] lg:gap-10">
      <aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24">
        <div className="hidden items-center gap-3 rounded-2xl bg-primary-soft/60 p-4 lg:flex">
          <img src={user?.avatar || avatarPlaceholder} alt="" className="size-12 shrink-0 rounded-full border border-primary object-cover" />
          <div className="min-w-0">
            <p className="truncate font-bold text-navy">{user?.name}</p>
            <p className="truncate text-sm text-muted">{user?.email ?? user?.phone}</p>
          </div>
        </div>
        <nav ref={navRef} aria-label={t('account.menu')}>
          <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
            {LINKS.map(({ to, key, icon: Icon }) => (
              <li key={key} className="shrink-0">
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-full px-4 py-2.5 font-semibold whitespace-nowrap transition-colors lg:rounded-xl lg:py-3',
                      isActive ? 'bg-primary text-white' : 'bg-surface text-navy hover:bg-line lg:bg-transparent lg:hover:bg-surface',
                    )
                  }
                >
                  <Icon className="size-5" aria-hidden />
                  {t(`account.${key}`)}
                </NavLink>
              </li>
            ))}
            <li className="hidden lg:block">
              <button
                type="button"
                onClick={() => signOut()}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 font-semibold text-danger hover:bg-danger/5"
              >
                <LogOut className="size-5 rtl:-scale-x-100" aria-hidden />
                {t('account.signOut')}
              </button>
            </li>
          </ul>
        </nav>
      </aside>
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  )
}
