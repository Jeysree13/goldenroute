import React from 'react';
import {
  Ambulance,
  Building2,
  Clock,
  Home,
  Route,
  Settings,
  User,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ScreenId } from '../types';
import { EmergencyCallButton } from './EmergencyCallButton';
import { LanguageSwitcher } from './LanguageSwitcher';
import { OfflineBanner } from './OfflineBanner';

interface AppShellProps {
  children: React.ReactNode;
  hideBottomNav?: boolean;
}

export function AppShell({ children, hideBottomNav = false }: AppShellProps) {
  const { screen, navigate, isOnline, t, currentUser, reports } = useApp();

  const homeTarget: ScreenId =
    currentUser?.role === 'responder'
      ? 'responder_home'
      : currentUser?.role === 'hospital'
      ? 'hospital_home'
      : 'home';

  const navItems: {
    id: ScreenId;
    label: string;
    icon: React.ReactNode;
    active: boolean;
    badge?: number;
  }[] = [
    {
      id: homeTarget,
      label: t('common.home'),
      icon: <Home className="w-[18px] h-[18px]" aria-hidden="true" />,
      active: screen === 'home',
    },
    {
      id: 'history',
      label: t('common.history'),
      icon: <Clock className="w-[18px] h-[18px]" aria-hidden="true" />,
      active: screen === 'history',
      badge: reports.length > 0 ? reports.length : undefined,
    },
    {
      id: 'settings',
      label: t('common.settings'),
      icon: <Settings className="w-[18px] h-[18px]" aria-hidden="true" />,
      active: screen === 'settings' || screen === 'auth',
    },
  ];

  const isWideWorkspace =
    screen === 'responder_home' ||
    screen === 'responder_detail' ||
    screen === 'hospital_home';

  return (
    <div className="min-h-[100dvh] flex flex-col lg:flex-row bg-canvas text-ink-900 dark:bg-ink-950 dark:text-ink-50">
      {/* Clean BizLink-inspired left sidebar on desktop */}
      {!hideBottomNav && (
        <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:shrink-0 bg-white border-r border-line p-5 justify-between sticky top-0 h-[100dvh] dark:bg-ink-900 dark:border-ink-800">
          <div className="flex flex-col gap-7">
            <button
              type="button"
              onClick={() => navigate(homeTarget)}
              className="flex items-center gap-2.5 text-left rounded-xl p-1 hover:opacity-85 transition-opacity"
              aria-label={t('app.name')}
            >
              <span className="w-9 h-9 rounded-xl bg-ink-900 text-white flex items-center justify-center shrink-0 dark:bg-white dark:text-ink-900">
                <Route className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="font-display font-bold text-lg tracking-tight text-ink-900 dark:text-white">
                  {t('app.name')}
                </span>
                <span className="text-xs font-medium text-ink-500 dark:text-ink-400">
                  {t('app.tagline')}
                </span>
              </span>
            </button>

            <nav aria-label="Sidebar navigation" className="flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={item.active ? 'page' : undefined}
                  className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors ${
                    item.active
                      ? 'bg-warm text-ink-900 font-semibold dark:bg-ink-800 dark:text-white'
                      : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-800/70'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="px-2 py-0.5 rounded-full bg-white border border-line text-xs font-semibold text-ink-700 dark:bg-ink-900 dark:border-ink-700 dark:text-ink-200">
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </nav>

            {/* Quick role shortcuts */}
            <div className="pt-5 border-t border-line dark:border-ink-800 flex flex-col gap-1">
              <p className="px-3.5 mb-1 text-xs font-semibold uppercase tracking-wider text-ink-400">
                {t('home.quickLinks')}
              </p>
              <button
                type="button"
                onClick={() => navigate('responder_home')}
                className={`w-full min-h-[40px] px-3.5 rounded-xl flex items-center gap-2.5 text-sm font-medium transition-colors ${
                  screen === 'responder_home' || screen === 'responder_detail'
                    ? 'bg-warm text-ink-900 font-semibold dark:bg-ink-800 dark:text-white'
                    : 'text-ink-600 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800/70'
                }`}
              >
                <Ambulance className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{t('auth.roleResponder')}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('hospital_home')}
                className={`w-full min-h-[40px] px-3.5 rounded-xl flex items-center gap-2.5 text-sm font-medium transition-colors ${
                  screen === 'hospital_home'
                    ? 'bg-warm text-ink-900 font-semibold dark:bg-ink-800 dark:text-white'
                    : 'text-ink-600 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800/70'
                }`}
              >
                <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{t('auth.roleHospital')}</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-line dark:border-ink-800 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => navigate(currentUser ? 'settings' : 'auth')}
              className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-ink-50 text-left dark:hover:bg-ink-800"
            >
              <span className="w-9 h-9 rounded-full bg-warm border border-line flex items-center justify-center shrink-0 text-ink-700 dark:bg-ink-800 dark:border-ink-700 dark:text-ink-200">
                <User className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="flex flex-col min-w-0 leading-tight">
                <span className="text-sm font-semibold text-ink-900 truncate dark:text-white">
                  {currentUser ? currentUser.name : t('common.signIn')}
                </span>
                <span className="text-xs text-ink-500 truncate dark:text-ink-400">
                  {currentUser ? currentUser.mobile : t('common.anonymous')}
                </span>
              </span>
            </button>
          </div>
        </aside>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Crisp airy white top bar */}
        <header className="sticky top-0 z-40 bg-white border-b border-line dark:bg-ink-900 dark:border-ink-800">
          <div
            className={`${
              isWideWorkspace ? 'max-w-5xl' : 'max-w-2xl'
            } mx-auto px-3 sm:px-4 min-h-[64px] flex items-center justify-between gap-1.5 sm:gap-2`}
          >
            <button
              type="button"
              onClick={() =>
                navigate(screen === 'language_select' ? 'language_select' : homeTarget)
              }
              className="flex items-center gap-2 min-h-[44px] min-w-0 text-left rounded-xl hover:opacity-85 transition-opacity"
              aria-label={t('app.name')}
            >
              <span
                className={`w-9 h-9 rounded-xl bg-ink-900 text-white flex items-center justify-center shrink-0 dark:bg-white dark:text-ink-900 ${
                  !hideBottomNav ? 'lg:hidden' : ''
                }`}
              >
                <Route className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span className="flex flex-col leading-tight min-w-0">
                <span
                  className={`font-display font-bold text-sm sm:text-base tracking-tight text-ink-900 truncate dark:text-white ${
                    !hideBottomNav ? 'lg:hidden' : ''
                  }`}
                >
                  {t('app.name')}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-600 dark:text-ink-300">
                  {isOnline ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-safe" aria-hidden="true" />
                      <Wifi className="w-3.5 h-3.5 text-safe hidden sm:inline" aria-hidden="true" />
                      <span>{t('common.online')}</span>
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 rounded-full bg-amber-500" aria-hidden="true" />
                      <WifiOff className="w-3.5 h-3.5 text-caution hidden sm:inline" aria-hidden="true" />
                      <span>{t('common.offline')}</span>
                    </>
                  )}
                </span>
              </span>
            </button>

            <div className="flex items-center gap-2 shrink-0">
              <LanguageSwitcher />
              <EmergencyCallButton compact />
            </div>
          </div>
        </header>

        <OfflineBanner />

        <main
          className={`flex-1 w-full ${
            isWideWorkspace ? 'max-w-5xl' : 'max-w-2xl'
          } mx-auto px-4 sm:px-6 py-6 pb-28 lg:pb-12`}
        >
          {children}
        </main>
      </div>

      {/* Mobile crisp white bottom tab bar */}
      {!hideBottomNav && (
        <nav
          aria-label="Primary navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-line dark:bg-ink-900 dark:border-ink-800"
        >
          <div className="max-w-2xl mx-auto grid grid-cols-3 px-2 py-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={item.active ? 'page' : undefined}
                className={`min-h-[54px] rounded-xl flex flex-col items-center justify-center gap-1 text-xs transition-colors ${
                  item.active
                    ? 'bg-warm text-ink-900 font-semibold dark:bg-ink-800 dark:text-white'
                    : 'text-ink-500 font-medium hover:bg-ink-50 dark:text-ink-400 dark:hover:bg-ink-800/70'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
