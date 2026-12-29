import React from 'react';
import {
  Compass,
  Home,
  MessageCircle,
  Moon,
  Sun,
  TrendingUp,
  User,
} from 'lucide-react';
import type { NavTab, ThemeMode, UserProfile } from '../types/aura';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallButton';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  profile: UserProfile;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'companion', label: 'Companion', icon: MessageCircle },
  { id: 'growth', label: 'My Growth', icon: TrendingUp },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'profile', label: 'Profile', icon: User },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  profile,
  children,
}) => {
  const activeMeta = NAV_ITEMS.find((i) => i.id === activeTab) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#FAF8F4] dark:bg-[#0B0D1C] text-[#13162B] dark:text-[#F5F2EA] flex">
      {/* Desktop sidebar rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-[#E5E1D8] dark:border-[#B6AFE0]/12 bg-[#F6F3EC] dark:bg-[#0E1122] px-5 py-6 justify-between">
        <div>
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <img src="/icon.svg" alt="AURA emblem" className="w-8 h-8 rounded-lg shrink-0" />
            <span className="aura-serif text-xl font-medium tracking-tight text-[#13162B] dark:text-[#F5F2EA]">
              AURA
            </span>
          </button>

          <nav className="mt-8 space-y-1.5" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#5B4BE0] dark:bg-[#8B7CF6]/20 text-white dark:text-[#E5DFFF]'
                      : 'text-[#575B75] dark:text-[#B8B3CF] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[#13162B] dark:hover:text-[#F5F2EA]'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'dark:text-[#C4B8FF]' : ''}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-5 border-t border-[#E5E1D8] dark:border-[#B6AFE0]/12">
          <PWAInstallButton />
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className="flex items-center gap-2.5 min-w-0 cursor-pointer"
            >
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white shrink-0"
                style={{ backgroundColor: profile.avatarAccent }}
              >
                {profile.avatarInitials}
              </span>
              <span className="text-xs font-medium truncate text-[#13162B] dark:text-[#F5F2EA]">
                {profile.name}
              </span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-[#E5E1D8] dark:border-[#B6AFE0]/16 text-[#575B75] dark:text-[#B8B3CF] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact mobile sticky top bar (52px) */}
        <header className="lg:hidden sticky top-0 z-30 h-[52px] aura-glass border-b border-[#E5E1D8] dark:border-[#B6AFE0]/12 px-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <img src="/icon.svg" alt="" className="w-6 h-6 rounded-md shrink-0" />
            <span className="aura-serif text-base font-medium truncate">
              {activeTab === 'home' ? 'AURA' : activeMeta.label}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={onToggleTheme}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-[#575B75] dark:text-[#B8B3CF] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8 pb-24 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Fixed Mobile Bottom Navigation (64px + safe-area, stays under 15% cap with 52px header) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 aura-glass border-t border-[#E5E1D8] dark:border-[#B6AFE0]/14 pb-safe"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 h-16 items-center px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#5B4BE0] dark:text-[#C4B8FF]'
                    : 'text-[#6A6E88] dark:text-[#8E89A8]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
};
