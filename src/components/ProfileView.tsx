import React, { useState } from 'react';
import {
  Bell,
  Download,
  Edit3,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type {
  AuraAppState,
  DiscoveryCategory,
  MemoryItem,
  NotificationPreferences,
  ThemeMode,
  UserProfile,
} from '../types/aura';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  state: AuraAppState;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onSetTheme: (theme: ThemeMode) => void;
  onAddMemory: (item: Omit<MemoryItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateMemory: (id: string, content: string) => void;
  onDeleteMemory: (id: string) => void;
  onUpdateNotifications: (updates: Partial<NotificationPreferences>) => void;
  onResetAllData: () => void;
}

const DISCOVERY_CATEGORY_OPTIONS: Array<{ id: DiscoveryCategory; label: string }> = [
  { id: 'science', label: 'Science of the Day' },
  { id: 'history', label: 'This Day in History' },
  { id: 'person', label: 'Person of the Day' },
  { id: 'psychology', label: 'Psychology Fact' },
  { id: 'tech', label: 'Technology & AI' },
  { id: 'inspiration', label: 'Inspiration Story' },
];

const AVATAR_ACCENTS = ['#8B7CF6', '#5B4BE0', '#A38B5A', '#4C7A94', '#7C658C'];

export const ProfileView: React.FC<ProfileViewProps> = ({
  state,
  onUpdateProfile,
  onSetTheme,
  onAddMemory,
  onUpdateMemory,
  onDeleteMemory,
  onUpdateNotifications,
  onResetAllData,
}) => {
  const { profile, memories, notifications, theme } = state;

  const [newMemoryText, setNewMemoryText] = useState('');
  const [newMemoryCategory, setNewMemoryCategory] = useState<MemoryItem['category']>('goal');
  const [editingMemoryId, setEditingMemoryId] = useState<string | null>(null);
  const [editingMemoryText, setEditingMemoryText] = useState('');
  const [notifFeedback, setNotifFeedback] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const toggleCategory = (cat: DiscoveryCategory) => {
    const exists = profile.enabledCategories.includes(cat);
    const next = exists
      ? profile.enabledCategories.filter((c) => c !== cat)
      : [...profile.enabledCategories, cat];
    if (next.length > 0) {
      onUpdateProfile({ enabledCategories: next });
    }
  };

  const handleAddMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemoryText.trim()) return;
    onAddMemory({
      category: newMemoryCategory,
      content: newMemoryText.trim(),
      sensitive: newMemoryCategory === 'personal',
      source: 'user',
    });
    setNewMemoryText('');
  };

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifFeedback('This browser does not support the Notification API.');
      onUpdateNotifications({ browserPermission: 'unsupported', enabled: false });
      return;
    }
    try {
      const result = await Notification.requestPermission();
      onUpdateNotifications({ browserPermission: result, enabled: result === 'granted' });
      if (result === 'granted') {
        new Notification('AURA notifications active', {
          body: 'You will receive browser alerts while AURA is open. Server-side Web Push connects in Phase 5.',
          icon: '/pwa-192x192.png',
        });
        setNotifFeedback('Permission granted! Test alert sent.');
      } else {
        setNotifFeedback('Notification permission was declined or blocked in browser settings.');
      }
    } catch {
      setNotifFeedback('Could not request notification permission in this context.');
    }
  };

  const handleExportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aura-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 aura-enter">
      <div>
        <h1 className="text-2xl sm:text-3xl font-medium tracking-tight">Profile & Privacy</h1>
        <p className="mt-1 text-sm text-[#575B75] dark:text-[#B8B3CF]">
          Manage your identity, approved personal memories, discovery feed, and device preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Profile + Preferences + Theme + Install */}
        <div className="lg:col-span-5 space-y-6">
          <section className="aura-surface rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-4">
              <span
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-semibold text-white shrink-0"
                style={{ backgroundColor: profile.avatarAccent }}
              >
                {profile.avatarInitials}
              </span>
              <div className="min-w-0">
                <h2 className="text-lg font-medium truncate">{profile.name}</h2>
                <p className="text-xs text-[#575B75] dark:text-[#B8B3CF] truncate">
                  {profile.email}
                  <span aria-hidden="true"> · </span>
                  {profile.timeZone}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              {AVATAR_ACCENTS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => onUpdateProfile({ avatarAccent: color })}
                  aria-label={`Select accent color ${color}`}
                  className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                    profile.avatarAccent === color ? 'ring-2 ring-offset-2 ring-[#8B7CF6] scale-105' : ''
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>

            <div className="space-y-3 pt-2">
              <div>
                <label htmlFor="prof-name" className="block text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] mb-1">
                  Display name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={profile.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    const initials = val
                      .trim()
                      .split(/\s+/)
                      .map((p) => p[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase();
                    onUpdateProfile({ name: val, avatarInitials: initials || 'A' });
                  }}
                  className="w-full min-h-[42px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="prof-bio" className="block text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] mb-1">
                  About you
                </label>
                <textarea
                  id="prof-bio"
                  rows={2}
                  value={profile.bio}
                  onChange={(e) => onUpdateProfile({ bio: e.target.value })}
                  className="w-full rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3.5 py-2.5 text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="prof-lang" className="block text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] mb-1">
                    Language
                  </label>
                  <select
                    id="prof-lang"
                    value={profile.preferredLanguage}
                    onChange={(e) => onUpdateProfile({ preferredLanguage: e.target.value })}
                    className="w-full min-h-[40px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-white dark:bg-[#0B0D1C] px-3 text-xs"
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="prof-style" className="block text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] mb-1">
                    Learning style
                  </label>
                  <select
                    id="prof-style"
                    value={profile.learningStyle}
                    onChange={(e) =>
                      onUpdateProfile({ learningStyle: e.target.value as UserProfile['learningStyle'] })
                    }
                    className="w-full min-h-[40px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-white dark:bg-[#0B0D1C] px-3 text-xs"
                  >
                    <option value="practical">Practical examples</option>
                    <option value="conceptual">First principles</option>
                    <option value="visual">Visual analogies</option>
                    <option value="story-based">Stories & context</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          {/* Theme & PWA */}
          <section className="aura-surface rounded-3xl p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-medium">Appearance & App Install</h2>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#EFECE3] dark:bg-[#0B0D1C]">
              <button
                type="button"
                onClick={() => onSetTheme('dark')}
                className={`min-h-[38px] rounded-lg text-xs font-medium cursor-pointer ${
                  theme === 'dark' ? 'bg-[#1A1E38] text-[#F5F2EA]' : 'text-[#575B75]'
                }`}
              >
                Midnight Dark
              </button>
              <button
                type="button"
                onClick={() => onSetTheme('light')}
                className={`min-h-[38px] rounded-lg text-xs font-medium cursor-pointer ${
                  theme === 'light' ? 'bg-white text-[#13162B] shadow-xs' : 'text-[#B8B3CF]'
                }`}
              >
                Warm Light
              </button>
            </div>
            <PWAInstallButton />
          </section>

          {/* Discovery Customization */}
          <section className="aura-surface rounded-3xl p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-medium">Daily Discovery Categories</h2>
            <p className="text-xs text-[#575B75] dark:text-[#B8B3CF]">
              Choose which categories appear in your daily feed.
            </p>
            <div className="space-y-2 pt-1">
              {DISCOVERY_CATEGORY_OPTIONS.map((cat) => {
                const active = profile.enabledCategories.includes(cat.id);
                return (
                  <label
                    key={cat.id}
                    className="flex items-center justify-between py-1.5 text-sm cursor-pointer"
                  >
                    <span>{cat.label}</span>
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() => toggleCategory(cat.id)}
                      className="w-4 h-4 accent-[#5B4BE0]"
                    />
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right column: Long-Term Memory + Notifications + Data Controls */}
        <div className="lg:col-span-7 space-y-6">
          {/* Long-Term Personal Memory */}
          <section className="aura-surface rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-medium tracking-tight">Long-Term Personal Memory</h2>
                <p className="text-xs text-[#575B75] dark:text-[#B8B3CF] mt-1 leading-relaxed">
                  Only facts you approve are kept here and used in Companion conversations. Currently saved in this browser; Phase 2 moves memories to PostgreSQL with row-level isolation and semantic search (RAG).
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium shrink-0 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.memoryEnabled}
                  onChange={(e) => onUpdateProfile({ memoryEnabled: e.target.checked })}
                  className="w-4 h-4 accent-[#5B4BE0]"
                />
                <span>Enabled</span>
              </label>
            </div>

            <form onSubmit={handleAddMemory} className="flex flex-col sm:flex-row gap-2">
              <select
                value={newMemoryCategory}
                onChange={(e) => setNewMemoryCategory(e.target.value as MemoryItem['category'])}
                aria-label="Memory category"
                className="min-h-[42px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-white dark:bg-[#0B0D1C] px-3 text-xs sm:w-36"
              >
                <option value="goal">Goal</option>
                <option value="project">Project</option>
                <option value="academic">Academic</option>
                <option value="preference">Preference</option>
                <option value="habit">Habit</option>
                <option value="milestone">Milestone</option>
                <option value="personal">Personal</option>
              </select>
              <input
                type="text"
                value={newMemoryText}
                onChange={(e) => setNewMemoryText(e.target.value)}
                placeholder="Add something useful for AURA to remember..."
                aria-label="New memory content"
                className="flex-1 min-w-0 min-h-[42px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3.5 text-sm"
              />
              <button
                type="submit"
                className="min-h-[42px] px-4 rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </form>

            <div className="divide-y divide-[#ECE8DF] dark:divide-[#B6AFE0]/10">
              {memories.length === 0 ? (
                <p className="py-5 text-sm text-[#575B75] dark:text-[#B8B3CF] text-center">
                  No saved memories yet.
                </p>
              ) : (
                memories.map((mem) => (
                  <div key={mem.id} className="py-3.5 flex items-start justify-between gap-3">
                    {editingMemoryId === mem.id ? (
                      <div className="flex-1 flex gap-2">
                        <input
                          type="text"
                          value={editingMemoryText}
                          onChange={(e) => setEditingMemoryText(e.target.value)}
                          className="flex-1 min-h-[38px] rounded-lg border border-[#8B7CF6] bg-transparent px-3 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (editingMemoryText.trim()) onUpdateMemory(mem.id, editingMemoryText.trim());
                            setEditingMemoryId(null);
                          }}
                          className="min-h-[38px] px-3 rounded-lg bg-[#5B4BE0] text-white text-xs font-medium cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-medium text-[#5B4BE0] dark:text-[#C4B8FF] capitalize">
                          {mem.category}
                          {mem.sensitive && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span>User-approved personal note</span>
                            </>
                          )}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed">{mem.content}</p>
                      </div>
                    )}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMemoryId(mem.id);
                          setEditingMemoryText(mem.content);
                        }}
                        aria-label={`Edit memory ${mem.content}`}
                        className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#575B75] dark:text-[#B8B3CF] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteMemory(mem.id)}
                        aria-label={`Delete memory ${mem.content}`}
                        className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#575B75] dark:text-[#B8B3CF] hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Notifications & Honest PWA Limitations */}
          <section className="aura-surface rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-base font-medium flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#5B4BE0] dark:text-[#C4B8FF]" />
                <span>Notifications & Scheduling</span>
              </h2>
              <span className="text-xs text-[#575B75] dark:text-[#B8B3CF]">
                Permission: {notifications.browserPermission}
              </span>
            </div>

            <div className="rounded-2xl bg-[#F4F1EA] dark:bg-[#191D36] p-4 text-xs text-[#4A4E69] dark:text-[#C7C2DC] leading-relaxed space-y-1.5">
              <p className="font-medium text-[#13162B] dark:text-[#F5F2EA]">
                Important PWA notification limitation
              </p>
              <p>
                Scheduled background push notifications when the app is closed require a backend Web Push service (VAPID keys + cron scheduler, planned for Phase 5). On iOS Safari, web push notifications only work after installing AURA to the Home Screen on iOS 16.4+.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <label className="flex items-center justify-between py-1 cursor-pointer">
                <span>Morning briefing</span>
                <input
                  type="checkbox"
                  checked={notifications.morningBriefing}
                  onChange={(e) => onUpdateNotifications({ morningBriefing: e.target.checked })}
                  className="w-4 h-4 accent-[#5B4BE0]"
                />
              </label>
              <label className="flex items-center justify-between py-1 cursor-pointer">
                <span>Task reminders</span>
                <input
                  type="checkbox"
                  checked={notifications.taskReminders}
                  onChange={(e) => onUpdateNotifications({ taskReminders: e.target.checked })}
                  className="w-4 h-4 accent-[#5B4BE0]"
                />
              </label>
              <label className="flex items-center justify-between py-1 cursor-pointer">
                <span>Evening reflection</span>
                <input
                  type="checkbox"
                  checked={notifications.eveningReflection}
                  onChange={(e) => onUpdateNotifications({ eveningReflection: e.target.checked })}
                  className="w-4 h-4 accent-[#5B4BE0]"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleRequestNotifications}
                className="min-h-[42px] px-4 rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-xs font-medium cursor-pointer"
              >
                Enable / Test browser alert
              </button>
              {notifFeedback && (
                <span className="text-xs text-[#575B75] dark:text-[#B8B3CF]">{notifFeedback}</span>
              )}
            </div>
          </section>

          {/* Privacy, Data Export & Implementation Phases */}
          <section className="aura-surface rounded-3xl p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-medium flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#5B4BE0] dark:text-[#C4B8FF]" />
              <span>Privacy, Data & Roadmap</span>
            </h2>

            <label className="flex items-center justify-between gap-4 py-1 text-sm cursor-pointer">
              <div>
                <p className="font-medium">Allow AURA to read journal entries</p>
                <p className="text-xs text-[#575B75] dark:text-[#B8B3CF]">
                  Off by default. Your journal stays strictly separate unless you opt in.
                </p>
              </div>
              <input
                type="checkbox"
                checked={profile.allowJournalContext}
                onChange={(e) => onUpdateProfile({ allowJournalContext: e.target.checked })}
                className="w-4 h-4 accent-[#5B4BE0] shrink-0"
              />
            </label>

            <div className="pt-2 border-t border-[#ECE8DF] dark:border-[#B6AFE0]/10 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#575B75] dark:text-[#B8B3CF]">
              <p>Phase 1 · Frontend, PWA, Onboarding (Complete)</p>
              <p>Phase 2 · PostgreSQL / Supabase & Auth (Next)</p>
              <p>Phase 3 · Server Gemini AI & RAG Memory (Ready)</p>
              <p>Phase 4–5 · Live Feed Sync & Web Push (Planned)</p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={handleExportData}
                className="min-h-[42px] px-4 rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/20 text-xs font-medium inline-flex items-center gap-2 hover:border-[#8B7CF6] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export my data (JSON)</span>
              </button>

              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="min-h-[42px] px-4 rounded-xl border border-rose-500/35 text-rose-600 dark:text-rose-400 text-xs font-medium inline-flex items-center gap-2 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset / Delete local account</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetAllData();
                      setConfirmDelete(false);
                    }}
                    className="min-h-[42px] px-4 rounded-xl bg-rose-600 text-white text-xs font-medium cursor-pointer"
                  >
                    Confirm delete all
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[42px] px-3 text-xs text-[#575B75] dark:text-[#B8B3CF] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
