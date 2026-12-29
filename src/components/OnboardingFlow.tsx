import React, { useState } from 'react';
import { ArrowRight, Check, Moon, Sun } from 'lucide-react';
import { ONBOARDING_HERO_IMAGE } from '../data/seedData';
import type { ThemeMode, UserProfile } from '../types/aura';
import { SafeImage } from './SafeImage';

interface OnboardingFlowProps {
  initialProfile: UserProfile;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onComplete: (updates: Partial<UserProfile>, mode: 'local-account' | 'local-guest') => void;
}

const INTEREST_OPTIONS = [
  'Science & Space',
  'Computer Science',
  'Psychology',
  'History',
  'Clear Communication',
  'Career & Leadership',
  'Habits & Focus',
  'Writing & Creativity',
];

const SLIDES = [
  {
    kicker: 'Your quiet daily space',
    title: 'A mentor that helps you think clearly, not just scroll faster.',
    body: 'AURA brings together your daily priorities, personal goals, private reflections, and source-cited discoveries inside one calm workspace.',
  },
  {
    kicker: 'Memory on your terms',
    title: 'Remembers what matters — only with your permission.',
    body: 'Save your goals, projects, and learning preferences so conversations stay relevant without repeating yourself. View, edit, or turn off memory anytime.',
  },
  {
    kicker: 'Learn every day',
    title: 'Grounded knowledge across science, history, psychology, and AI.',
    body: 'Each day opens with verified discoveries, transparent evidence notes, a short practical challenge, and a five-question quiz built to stick.',
  },
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialProfile,
  theme,
  onToggleTheme,
  onComplete,
}) => {
  const [step, setStep] = useState<'welcome' | 'auth' | 'personalize'>('welcome');
  const [slideIdx, setSlideIdx] = useState(0);
  const [authTab, setAuthTab] = useState<'signup' | 'signin'>('signup');
  const [name, setName] = useState(initialProfile.name === 'Maya' ? '' : initialProfile.name);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(initialProfile.interests);
  const [learningStyle, setLearningStyle] = useState<UserProfile['learningStyle']>(initialProfile.learningStyle);

  const toggleInterest = (item: string) => {
    setSelectedInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setAuthError('Please enter a password of at least 6 characters.');
      return;
    }
    if (authTab === 'signup' && !name.trim()) {
      setAuthError('Please enter the name you would like AURA to call you.');
      return;
    }
    setAuthError('');
    setStep('personalize');
  };

  const handleFinish = (mode: 'local-account' | 'local-guest') => {
    const finalName = name.trim() || 'Friend';
    const initials = finalName
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    onComplete(
      {
        name: finalName,
        email: email.trim() || initialProfile.email,
        avatarInitials: initials || 'A',
        interests: selectedInterests.length > 0 ? selectedInterests : initialProfile.interests,
        learningStyle,
        onboarded: true,
        authMode: mode,
      },
      mode
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] dark:bg-[#0B0D1C] text-[#13162B] dark:text-[#F5F2EA] flex flex-col">
      {/* Minimal top strip */}
      <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <span className="aura-serif text-xl font-medium tracking-tight text-[#13162B] dark:text-[#F5F2EA]">
          AURA
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleTheme}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[#E5E1D8] dark:border-[#B6AFE0]/18 text-[#575B75] dark:text-[#B8B3CF] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => handleFinish('local-guest')}
            className="px-3 py-2 text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] hover:text-[#13162B] dark:hover:text-[#F5F2EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Skip to app
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 py-6 sm:py-10 flex items-center">
        {step === 'welcome' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch w-full aura-enter">
            <div className="lg:col-span-6 relative rounded-3xl overflow-hidden min-h-[260px] lg:min-h-[460px] border border-[#E5E1D8] dark:border-[#B6AFE0]/16">
              <SafeImage
                src={ONBOARDING_HERO_IMAGE}
                alt="Calm twilight horizon over deep midnight water"
                className="w-full h-full object-cover"
                fallbackTitle="AURA Sanctuary"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D1C]/80 via-[#0B0D1C]/20 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <p className="text-xs text-[#E8C98F] font-medium tracking-wide">
                  Personal AI Mentor & Daily Companion
                </p>
                <p className="mt-1.5 text-sm text-[#F5F2EA]/90 max-w-md leading-relaxed">
                  Calm planning, honest reflection, and curated knowledge — designed for phone, tablet, and desktop.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center py-2">
              <p className="text-xs font-medium text-[#5B4BE0] dark:text-[#C4B8FF]">
                {SLIDES[slideIdx].kicker}
              </p>
              <h1 className="mt-3 text-3xl sm:text-4xl font-medium leading-[1.15] tracking-tight text-balance">
                {SLIDES[slideIdx].title}
              </h1>
              <p className="mt-4 text-base text-[#575B75] dark:text-[#B8B3CF] leading-relaxed max-w-xl">
                {SLIDES[slideIdx].body}
              </p>

              <div className="mt-8 flex items-center gap-2" role="tablist" aria-label="Introduction slides">
                {SLIDES.map((s, idx) => (
                  <button
                    key={s.kicker}
                    type="button"
                    role="tab"
                    aria-selected={idx === slideIdx}
                    aria-label={`Slide ${idx + 1}: ${s.kicker}`}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === slideIdx
                        ? 'w-8 bg-[#5B4BE0] dark:bg-[#8B7CF6]'
                        : 'w-2 bg-[#D7D2C6] dark:bg-[#2E3254] hover:bg-[#8B7CF6]/50'
                    }`}
                  />
                ))}
              </div>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                {slideIdx < SLIDES.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setSlideIdx((i) => i + 1)}
                    className="min-h-[48px] px-6 rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStep('auth')}
                    className="min-h-[48px] px-6 rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
                  >
                    <span>Create account or sign in</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setStep('personalize')}
                  className="min-h-[48px] px-6 rounded-xl aura-surface text-sm font-medium text-[#13162B] dark:text-[#F5F2EA] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                >
                  Continue as guest
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 'auth' && (
          <div className="w-full max-w-md mx-auto aura-surface rounded-3xl p-6 sm:p-8 shadow-xl aura-enter">
            <h1 className="text-2xl font-medium tracking-tight">
              {authTab === 'signup' ? 'Create your AURA profile' : 'Welcome back'}
            </h1>
            <p className="mt-2 text-sm text-[#575B75] dark:text-[#B8B3CF] leading-relaxed">
              This Phase 1 preview saves your profile privately in this browser. Cloud sync via PostgreSQL and Auth connects in Phase 2.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F0ECE3] dark:bg-[#0B0D1C]">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('signup');
                  setAuthError('');
                }}
                className={`min-h-[38px] text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  authTab === 'signup'
                    ? 'bg-white dark:bg-[#1A1E38] text-[#13162B] dark:text-[#F5F2EA] shadow-xs'
                    : 'text-[#575B75] dark:text-[#B8B3CF]'
                }`}
              >
                Create account
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('signin');
                  setAuthError('');
                }}
                className={`min-h-[38px] text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  authTab === 'signin'
                    ? 'bg-white dark:bg-[#1A1E38] text-[#13162B] dark:text-[#F5F2EA] shadow-xs'
                    : 'text-[#575B75] dark:text-[#B8B3CF]'
                }`}
              >
                Sign in
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
              {authTab === 'signup' && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] mb-1.5">
                    Your name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Maya"
                    className="w-full min-h-[44px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/20 bg-transparent px-3.5 text-sm focus:border-[#8B7CF6]"
                  />
                </div>
              )}
              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] mb-1.5">
                  Email address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[44px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/20 bg-transparent px-3.5 text-sm focus:border-[#8B7CF6]"
                />
              </div>
              <div>
                <label htmlFor="auth-password" className="block text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] mb-1.5">
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full min-h-[44px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/20 bg-transparent px-3.5 text-sm focus:border-[#8B7CF6]"
                />
              </div>

              {authError && (
                <p className="text-xs text-rose-600 dark:text-rose-400" role="alert">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-sm font-medium hover:opacity-95 transition-opacity cursor-pointer"
              >
                {authTab === 'signup' ? 'Continue to personalization' : 'Continue'}
              </button>
            </form>

            <button
              type="button"
              onClick={() => setStep('welcome')}
              className="mt-4 w-full py-2 text-xs text-[#575B75] dark:text-[#B8B3CF] hover:text-[#13162B] dark:hover:text-[#F5F2EA] cursor-pointer"
            >
              Back to introduction
            </button>
          </div>
        )}

        {step === 'personalize' && (
          <div className="w-full max-w-2xl mx-auto aura-surface rounded-3xl p-6 sm:p-8 shadow-xl aura-enter">
            <h1 className="text-2xl sm:text-3xl font-medium tracking-tight">Personalize your daily space</h1>
            <p className="mt-2 text-sm text-[#575B75] dark:text-[#B8B3CF]">
              You can adjust all of these preferences anytime in Profile.
            </p>

            <div className="mt-6 space-y-6">
              <div>
                <label htmlFor="pref-name" className="block text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] mb-1.5">
                  What should AURA call you?
                </label>
                <input
                  id="pref-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Maya"
                  className="w-full max-w-sm min-h-[44px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/20 bg-transparent px-3.5 text-sm"
                />
              </div>

              <div>
                <p className="text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] mb-2.5">
                  Topics you enjoy exploring
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {INTEREST_OPTIONS.map((item) => {
                    const active = selectedInterests.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleInterest(item)}
                        className={`min-h-[42px] px-3 rounded-xl text-xs font-medium border transition-colors flex items-center justify-center gap-1.5 text-center cursor-pointer ${
                          active
                            ? 'bg-[#5B4BE0]/10 dark:bg-[#8B7CF6]/20 border-[#5B4BE0]/50 dark:border-[#8B7CF6]/60 text-[#4B3CC4] dark:text-[#E5DFFF]'
                            : 'border-[#E5E1D8] dark:border-[#B6AFE0]/14 text-[#575B75] dark:text-[#B8B3CF] hover:border-[#8B7CF6]/40'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                        <span className="truncate">{item}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] mb-2.5">
                  Preferred explanation approach
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'practical', label: 'Practical examples' },
                    { id: 'conceptual', label: 'First principles' },
                    { id: 'visual', label: 'Visual analogies' },
                    { id: 'story-based', label: 'Stories & context' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLearningStyle(opt.id as UserProfile['learningStyle'])}
                      className={`min-h-[42px] px-3 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                        learningStyle === opt.id
                          ? 'bg-[#5B4BE0] dark:bg-[#8B7CF6] border-transparent text-white'
                          : 'border-[#E5E1D8] dark:border-[#B6AFE0]/14 text-[#575B75] dark:text-[#B8B3CF]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => handleFinish(email ? 'local-account' : 'local-guest')}
                  className="min-h-[48px] px-6 rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
                >
                  <span>Enter my daily space</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setStep('welcome')}
                  className="min-h-[48px] px-5 rounded-xl aura-surface text-sm font-medium text-[#575B75] dark:text-[#B8B3CF] cursor-pointer"
                >
                  Back
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
