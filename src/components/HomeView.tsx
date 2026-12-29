import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  MessageCircle,
  Plus,
} from 'lucide-react';
import { DAILY_DISCOVERIES, DAILY_MOTIVATIONS, HERO_BANNER_IMAGE, MINI_CHALLENGES } from '../data/seedData';
import type {
  DiscoverSubTab,
  GrowthSubTab,
  Habit,
  NavTab,
  QuizAttempt,
  TaskItem,
  TaskPriority,
  TaskRecurrence,
  UserProfile,
} from '../types/aura';
import {
  calculateDailyProgress,
  calculateHabitStreak,
  formatGreeting,
  parseNaturalTask,
  toLocalDateKey,
} from '../utils/auraLogic';
import { ProgressRing } from './ProgressRing';
import { SafeImage } from './SafeImage';

interface HomeViewProps {
  profile: UserProfile;
  tasks: TaskItem[];
  habits: Habit[];
  quizAttempts: QuizAttempt[];
  completedChallengeIds: string[];
  onToggleTask: (id: string) => void;
  onAddTask: (task: Omit<TaskItem, 'id' | 'createdAt' | 'completed'>) => void;
  onToggleHabitToday: (id: string) => void;
  onNavigate: (tab: NavTab, options?: { growthTab?: GrowthSubTab; discoverTab?: DiscoverSubTab; prompt?: string }) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  profile,
  tasks,
  habits,
  quizAttempts,
  completedChallengeIds,
  onToggleTask,
  onAddTask,
  onToggleHabitToday,
  onNavigate,
}) => {
  const now = new Date();
  const todayKey = toLocalDateKey(now);
  const { greeting, dayLabel, dateLabel } = formatGreeting(now, profile.name);
  const motivation = DAILY_MOTIVATIONS[now.getDate() % DAILY_MOTIVATIONS.length];

  const quizDoneToday = quizAttempts.some((a) => a.date === todayKey);
  const progress = calculateDailyProgress(tasks, habits, todayKey, quizDoneToday);

  const todayTasks = tasks.filter((t) => t.dueDate === todayKey || (!t.completed && t.recurrence === 'daily'));
  const upcomingReminders = tasks
    .filter((t) => !t.completed && t.reminderEnabled)
    .sort((a, b) => `${a.dueDate} ${a.dueTime}`.localeCompare(`${b.dueDate} ${b.dueTime}`))
    .slice(0, 3);

  const dailyHabits = habits.filter((h) => h.cadence === 'daily');
  const featuredDiscovery = DAILY_DISCOVERIES.find((d) =>
    profile.enabledCategories.includes(d.category)
  ) || DAILY_DISCOVERIES[0];
  const todayChallenge = MINI_CHALLENGES[now.getDate() % MINI_CHALLENGES.length];
  const challengeDone = completedChallengeIds.includes(todayChallenge.id);

  // Smart natural-language task capture state
  const [quickTaskInput, setQuickTaskInput] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [pendingTask, setPendingTask] = useState<{
    title: string;
    dueDate: string;
    dueTime: string;
    recurrence: TaskRecurrence;
    priority: TaskPriority;
    missingInfoQuestion: string;
    reminderEnabled: boolean;
  } | null>(null);
  const [taskNotice, setTaskNotice] = useState('');
  const [companionPrompt, setCompanionPrompt] = useState('');

  const handleParseTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTaskInput.trim()) return;
    setTaskNotice('');
    setExtracting(true);

    // Always run deterministic local parser first so UI is immediate and reliable
    let parsed = parseNaturalTask(quickTaskInput, now);
    let missingQuestion = parsed.missingInfoQuestion;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 2500);
    try {
      const resp = await fetch('/api/ai/extract-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: quickTaskInput, localDate: todayKey }),
        signal: controller.signal,
      });
      if (resp.ok) {
        const aiData = await resp.json();
        if (aiData.title) {
          parsed = {
            ...parsed,
            title: String(aiData.title),
            dueDate: aiData.dueDate || parsed.dueDate,
            dueTime: aiData.dueTime || parsed.dueTime,
            recurrence: (['none', 'daily', 'weekly', 'custom'].includes(aiData.recurrence)
              ? aiData.recurrence
              : parsed.recurrence) as TaskRecurrence,
            priority: (['low', 'medium', 'high'].includes(aiData.priority)
              ? aiData.priority
              : parsed.priority) as TaskPriority,
          };
          missingQuestion = aiData.missingInfoQuestion || '';
        }
      }
    } catch {
      // Fallback smoothly to deterministic local parser result
    } finally {
      window.clearTimeout(timeoutId);
      setExtracting(false);
    }

    setPendingTask({
      title: parsed.title,
      dueDate: parsed.dueDate || todayKey,
      dueTime: parsed.dueTime || '19:00',
      recurrence: parsed.recurrence,
      priority: parsed.priority,
      missingInfoQuestion: missingQuestion,
      reminderEnabled: true,
    });
  };

  const handleConfirmPendingTask = () => {
    if (!pendingTask || !pendingTask.title.trim()) return;
    onAddTask({
      title: pendingTask.title.trim(),
      dueDate: pendingTask.dueDate,
      dueTime: pendingTask.dueTime,
      recurrence: pendingTask.recurrence,
      priority: pendingTask.priority,
      reminderEnabled: pendingTask.reminderEnabled,
    });
    setQuickTaskInput('');
    setPendingTask(null);
    setTaskNotice('Saved to your tasks. Configure browser notifications in Profile for live alerts.');
  };

  const handleQuickCompanionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companionPrompt.trim()) {
      onNavigate('companion');
      return;
    }
    const text = companionPrompt.trim();
    setCompanionPrompt('');
    onNavigate('companion', { prompt: text });
  };

  return (
    <div className="space-y-6 lg:space-y-8 aura-enter">
      {/* Greeting & Atmospheric Hero Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 relative rounded-3xl overflow-hidden border border-[#E5E1D8] dark:border-[#B6AFE0]/14 min-h-[220px] flex flex-col justify-end p-6 sm:p-8">
          <SafeImage
            src={HERO_BANNER_IMAGE}
            alt="Minimalist study sanctuary at blue hour twilight"
            className="absolute inset-0 w-full h-full object-cover"
            fallbackTitle="My Daily Space"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D1C]/92 via-[#0B0D1C]/62 to-[#0B0D1C]/25" />
          <div className="relative z-10 max-w-2xl">
            <p className="text-xs font-medium text-[#E8C98F] tracking-wide">
              {dayLabel} <span aria-hidden="true">·</span> {dateLabel}
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-medium tracking-tight text-[#F5F2EA] text-balance">
              {greeting}
            </h1>
            <p className="mt-2.5 text-sm sm:text-[15px] text-[#E6E2D8]/90 leading-relaxed max-w-xl">
              {motivation}
            </p>
          </div>
        </div>

        {/* Daily Progress Summary Ring */}
        <div className="lg:col-span-4 aura-surface rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-medium text-[#13162B] dark:text-[#F5F2EA]">Today’s Rhythm</h2>
              <p className="mt-1 text-xs text-[#575B75] dark:text-[#B8B3CF]">
                Tasks, daily habits & quiz
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <ProgressRing
              percent={progress.overallPercent}
              size={112}
              strokeWidth={9}
              label="Today's completion progress"
              sublabel="complete"
            />
            <div className="space-y-2.5 text-xs flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#575B75] dark:text-[#B8B3CF]">Tasks</span>
                <span className="font-mono tabular-nums font-medium">
                  {progress.tasksCompleted}/{progress.tasksTotal}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#EAE6DC] dark:bg-[#232746] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#8B7CF6]"
                  style={{
                    width: `${progress.tasksTotal > 0 ? (progress.tasksCompleted / progress.tasksTotal) * 100 : 0}%`,
                  }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[#575B75] dark:text-[#B8B3CF]">Habits</span>
                <span className="font-mono tabular-nums font-medium">
                  {progress.habitsCompleted}/{progress.habitsTotal}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#EAE6DC] dark:bg-[#232746] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#E8C98F]"
                  style={{
                    width: `${progress.habitsTotal > 0 ? (progress.habitsCompleted / progress.habitsTotal) * 100 : 0}%`,
                  }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[#575B75] dark:text-[#B8B3CF]">Daily Quiz</span>
                <span className="font-medium text-[#5B4BE0] dark:text-[#C4B8FF]">
                  {progress.quizDone ? 'Done' : 'Pending'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Talk to AURA */}
      <section className="aura-surface rounded-2xl p-4 sm:p-5">
        <form onSubmit={handleQuickCompanionSubmit} className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <MessageCircle className="w-5 h-5 text-[#5B4BE0] dark:text-[#C4B8FF] shrink-0" />
            <input
              type="text"
              value={companionPrompt}
              onChange={(e) => setCompanionPrompt(e.target.value)}
              placeholder="Ask AURA anything, think through a decision, or unpack a tough concept..."
              aria-label="Ask AURA"
              className="w-full min-h-[40px] bg-transparent text-sm placeholder:text-[#7E829B] dark:placeholder:text-[#7E7999] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="min-h-[42px] px-5 rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Talk to AURA</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </section>

      {/* Main Two-Column Daily Focus Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Priorities + Smart Task Capture + Habits */}
        <div className="lg:col-span-7 space-y-6">
          <section className="aura-surface rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-medium tracking-tight">Today’s Priorities</h2>
                <p className="text-xs text-[#575B75] dark:text-[#B8B3CF] mt-0.5">
                  Describe a task naturally and confirm the schedule before saving.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('growth', { growthTab: 'tasks' })}
                className="text-xs font-medium text-[#5B4BE0] dark:text-[#C4B8FF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                All tasks
              </button>
            </div>

            {/* Smart Natural-Language Task Bar */}
            <form onSubmit={handleParseTask} className="mt-4 flex gap-2">
              <input
                type="text"
                value={quickTaskInput}
                onChange={(e) => setQuickTaskInput(e.target.value)}
                placeholder='e.g. "Revise SQL every evening at 7 PM"'
                aria-label="Describe a task naturally"
                className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-[#FAF8F4] dark:bg-[#0B0D1C] px-3.5 text-sm placeholder:text-[#7E829B]"
              />
              <button
                type="submit"
                disabled={extracting}
                className="min-h-[44px] px-4 rounded-xl bg-[#13162B] dark:bg-[#F5F2EA] text-[#F5F2EA] dark:text-[#0B0D1C] text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-4 h-4" />
                <span>{extracting ? 'Parsing...' : 'Add'}</span>
              </button>
            </form>

            {/* Confirmation Step for Smart Task */}
            {pendingTask && (
              <div className="mt-4 rounded-2xl bg-[#F4F1EA] dark:bg-[#191D36] p-4 space-y-3 aura-enter">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-[#5B4BE0] dark:text-[#C4B8FF]">Confirm reminder details</p>
                    {pendingTask.missingInfoQuestion && (
                      <p className="text-xs text-[#575B75] dark:text-[#B8B3CF] mt-1">
                        {pendingTask.missingInfoQuestion}
                      </p>
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  value={pendingTask.title}
                  onChange={(e) => setPendingTask({ ...pendingTask, title: e.target.value })}
                  aria-label="Task title"
                  className="w-full min-h-[40px] rounded-lg border border-[#DDD7CB] dark:border-[#B6AFE0]/20 bg-white dark:bg-[#0B0D1C] px-3 text-sm"
                />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <input
                    type="date"
                    value={pendingTask.dueDate}
                    onChange={(e) => setPendingTask({ ...pendingTask, dueDate: e.target.value })}
                    aria-label="Due date"
                    className="min-h-[38px] rounded-lg border border-[#DDD7CB] dark:border-[#B6AFE0]/20 bg-white dark:bg-[#0B0D1C] px-2 text-xs"
                  />
                  <input
                    type="time"
                    value={pendingTask.dueTime}
                    onChange={(e) => setPendingTask({ ...pendingTask, dueTime: e.target.value })}
                    aria-label="Reminder time"
                    className="min-h-[38px] rounded-lg border border-[#DDD7CB] dark:border-[#B6AFE0]/20 bg-white dark:bg-[#0B0D1C] px-2 text-xs"
                  />
                  <select
                    value={pendingTask.recurrence}
                    onChange={(e) =>
                      setPendingTask({ ...pendingTask, recurrence: e.target.value as TaskRecurrence })
                    }
                    aria-label="Recurrence"
                    className="min-h-[38px] rounded-lg border border-[#DDD7CB] dark:border-[#B6AFE0]/20 bg-white dark:bg-[#0B0D1C] px-2 text-xs"
                  >
                    <option value="none">Once</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                  </select>
                  <select
                    value={pendingTask.priority}
                    onChange={(e) =>
                      setPendingTask({ ...pendingTask, priority: e.target.value as TaskPriority })
                    }
                    aria-label="Priority"
                    className="min-h-[38px] rounded-lg border border-[#DDD7CB] dark:border-[#B6AFE0]/20 bg-white dark:bg-[#0B0D1C] px-2 text-xs"
                  >
                    <option value="high">High priority</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setPendingTask(null)}
                    className="min-h-[38px] px-3.5 rounded-lg text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmPendingTask}
                    className="min-h-[38px] px-4 rounded-lg bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-xs font-medium hover:opacity-95 cursor-pointer"
                  >
                    Confirm & save
                  </button>
                </div>
              </div>
            )}

            {taskNotice && (
              <p className="mt-3 text-xs text-[#4B3CC4] dark:text-[#C4B8FF]" role="status">
                {taskNotice}
              </p>
            )}

            {/* Task rows with hairline dividers */}
            <div className="mt-5 divide-y divide-[#ECE8DF] dark:divide-[#B6AFE0]/10">
              {todayTasks.length === 0 ? (
                <p className="py-6 text-sm text-[#575B75] dark:text-[#B8B3CF] text-center">
                  No tasks scheduled for today yet. Add one above to set your focus.
                </p>
              ) : (
                todayTasks.map((task) => (
                  <div key={task.id} className="py-3.5 flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={task.completed ? `Mark "${task.title}" incomplete` : `Mark "${task.title}" complete`}
                      className="min-h-[32px] min-w-[32px] -ml-1 flex items-center justify-center text-[#5B4BE0] dark:text-[#C4B8FF] shrink-0 cursor-pointer"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Circle className="w-5 h-5 opacity-70" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          task.completed
                            ? 'line-through text-[#888B9F] dark:text-[#747091]'
                            : 'text-[#13162B] dark:text-[#F5F2EA]'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#575B75] dark:text-[#B8B3CF] tabular-nums">
                        {task.dueTime}
                        <span aria-hidden="true"> · </span>
                        {task.priority === 'high' ? 'High priority' : task.priority === 'low' ? 'Low priority' : 'Medium'}
                        {task.recurrence !== 'none' && (
                          <>
                            <span aria-hidden="true"> · </span>
                            Repeats {task.recurrence}
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Daily Habits Check-In */}
          <section className="aura-surface rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-medium tracking-tight">Habit Check-In</h2>
              <button
                type="button"
                onClick={() => onNavigate('growth', { growthTab: 'habits' })}
                className="text-xs font-medium text-[#5B4BE0] dark:text-[#C4B8FF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Manage habits
              </button>
            </div>
            <div className="mt-4 divide-y divide-[#ECE8DF] dark:divide-[#B6AFE0]/10">
              {dailyHabits.map((habit) => {
                const doneToday = habit.completedDates.includes(todayKey);
                const streak = calculateHabitStreak(habit.completedDates, todayKey);
                return (
                  <div key={habit.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#13162B] dark:text-[#F5F2EA] truncate">
                        {habit.title}
                      </p>
                      <p className="text-xs text-[#575B75] dark:text-[#B8B3CF] tabular-nums mt-0.5">
                        {habit.targetTime}
                        <span aria-hidden="true"> · </span>
                        {streak} day streak
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleHabitToday(habit.id)}
                      className={`min-h-[40px] px-4 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        doneToday
                          ? 'bg-[#5B4BE0]/12 dark:bg-[#8B7CF6]/20 text-[#4B3CC4] dark:text-[#E5DFFF]'
                          : 'border border-[#DDD7CB] dark:border-[#B6AFE0]/20 text-[#13162B] dark:text-[#F5F2EA] hover:border-[#8B7CF6]'
                      }`}
                    >
                      {doneToday && <Check className="w-3.5 h-3.5" />}
                      <span>{doneToday ? 'Done' : 'Check in'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Featured Discovery, Mini Challenge & Upcoming Reminders */}
        <div className="lg:col-span-5 space-y-6">
          {/* Daily Knowledge Discovery Card */}
          <section className="aura-surface rounded-3xl overflow-hidden flex flex-col">
            {featuredDiscovery.imageUrl && (
              <div className="h-44 w-full overflow-hidden">
                <SafeImage
                  src={featuredDiscovery.imageUrl}
                  alt={featuredDiscovery.title}
                  className="w-full h-full object-cover"
                  fallbackTitle={featuredDiscovery.categoryLabel}
                />
              </div>
            )}
            <div className="p-5 sm:p-6">
              <p className="text-xs text-[#5B4BE0] dark:text-[#C4B8FF] font-medium">
                {featuredDiscovery.categoryLabel}
                <span aria-hidden="true"> · </span>
                {featuredDiscovery.readMinutes} min read
              </p>
              <h2 className="mt-2 text-lg font-medium leading-snug text-[#13162B] dark:text-[#F5F2EA]">
                {featuredDiscovery.title}
              </h2>
              <p className="mt-2 text-sm text-[#575B75] dark:text-[#B8B3CF] leading-relaxed">
                {featuredDiscovery.subtitle}
              </p>
              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('discover', { discoverTab: 'feed' })}
                  className="min-h-[40px] px-4 rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-95 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Read discovery</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('discover', { discoverTab: 'quiz' })}
                  className="min-h-[40px] px-3 text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] hover:text-[#13162B] dark:hover:text-[#F5F2EA] cursor-pointer"
                >
                  Take daily quiz
                </button>
              </div>
            </div>
          </section>

          {/* Today's Mini Challenge */}
          <section className="aura-surface rounded-3xl p-5 sm:p-6">
            <p className="text-xs text-[#9C7A32] dark:text-[#E8C98F] font-medium">
              Today’s Mini Challenge
              <span aria-hidden="true"> · </span>
              {todayChallenge.duration}
            </p>
            <h2 className="mt-1.5 text-lg font-medium">{todayChallenge.title}</h2>
            <p className="mt-2 text-sm text-[#575B75] dark:text-[#B8B3CF] leading-relaxed">
              {todayChallenge.instruction}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('discover', { discoverTab: 'challenge' })}
              className="mt-4 min-h-[40px] px-4 rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/20 text-xs font-medium hover:border-[#8B7CF6] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{challengeDone ? 'Completed — view reflection' : 'Open challenge'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </section>

          {/* Upcoming Reminders */}
          <section className="aura-surface rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-base font-medium flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#5B4BE0] dark:text-[#C4B8FF]" />
                <span>Upcoming Reminders</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="text-xs text-[#575B75] dark:text-[#B8B3CF] hover:underline cursor-pointer"
              >
                Settings
              </button>
            </div>
            <div className="mt-3 divide-y divide-[#ECE8DF] dark:divide-[#B6AFE0]/10">
              {upcomingReminders.length === 0 ? (
                <p className="py-3 text-xs text-[#575B75] dark:text-[#B8B3CF]">
                  No active reminders scheduled.
                </p>
              ) : (
                upcomingReminders.map((rem) => (
                  <div key={rem.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <span className="font-medium truncate">{rem.title}</span>
                    <span className="font-mono tabular-nums text-[#575B75] dark:text-[#B8B3CF] shrink-0 inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {rem.dueDate.slice(5)} {rem.dueTime}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
