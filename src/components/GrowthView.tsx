import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  Circle,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { RELATIONSHIP_GUIDES, SKILL_GUIDES } from '../data/seedData';
import type {
  Goal,
  GrowthSubTab,
  Habit,
  JournalEntry,
  MoodOption,
  ReminderHistoryEntry,
  TaskItem,
  TaskPriority,
  TaskRecurrence,
} from '../types/aura';
import { calculateHabitStreak, getLastNDays, parseNaturalTask, toLocalDateKey } from '../utils/auraLogic';

interface GrowthViewProps {
  activeSubTab: GrowthSubTab;
  onChangeSubTab: (tab: GrowthSubTab) => void;
  goals: Goal[];
  habits: Habit[];
  tasks: TaskItem[];
  reminderHistory: ReminderHistoryEntry[];
  journalEntries: JournalEntry[];
  completedSkillIds: string[];
  allowJournalContext: boolean;
  weeklyReflections: Array<{
    id: string;
    date: string;
    wentWell: string;
    toImprove: string;
    learned: string;
    nextFocus: string;
  }>;
  onAddGoal: (goal: Omit<Goal, 'id' | 'createdAt'>) => void;
  onDeleteGoal: (id: string) => void;
  onToggleMilestone: (goalId: string, milestoneId: string) => void;
  onAddMilestone: (goalId: string, title: string) => void;
  onAddHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'completedDates'>) => void;
  onToggleHabitDate: (habitId: string, dateKey: string) => void;
  onDeleteHabit: (id: string) => void;
  onAddTask: (task: Omit<TaskItem, 'id' | 'createdAt' | 'completed'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onAddJournalEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onDeleteJournalEntry: (id: string) => void;
  onToggleAllowJournalContext: (val: boolean) => void;
  onToggleSkillComplete: (skillId: string) => void;
  onAddWeeklyReflection: (item: {
    wentWell: string;
    toImprove: string;
    learned: string;
    nextFocus: string;
  }) => void;
  onOpenRelationshipMentor: (prompt: string) => void;
}

const SUB_TABS: Array<{ id: GrowthSubTab; label: string }> = [
  { id: 'goals', label: 'Goals' },
  { id: 'habits', label: 'Habits' },
  { id: 'tasks', label: 'Tasks & Calendar' },
  { id: 'journal', label: 'Journal' },
  { id: 'relationships', label: 'Communication' },
  { id: 'skills', label: 'Skills & Review' },
];

const MOODS: MoodOption[] = ['calm', 'energized', 'thoughtful', 'grateful', 'tired', 'stressed'];

const REFLECTION_PROMPTS = [
  'What went well today that I want to repeat tomorrow?',
  'Where did I spend energy without real return?',
  'What small idea or lesson stuck with me today?',
];

export const GrowthView: React.FC<GrowthViewProps> = ({
  activeSubTab,
  onChangeSubTab,
  goals,
  habits,
  tasks,
  reminderHistory,
  journalEntries,
  completedSkillIds,
  allowJournalContext,
  weeklyReflections,
  onAddGoal,
  onDeleteGoal,
  onToggleMilestone,
  onAddMilestone,
  onAddHabit,
  onToggleHabitDate,
  onDeleteHabit,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onAddJournalEntry,
  onDeleteJournalEntry,
  onToggleAllowJournalContext,
  onToggleSkillComplete,
  onAddWeeklyReflection,
  onOpenRelationshipMentor,
}) => {
  const todayKey = toLocalDateKey();
  const last7Days = getLastNDays(7);

  // Goals state
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDesc, setGoalDesc] = useState('');
  const [goalHorizon, setGoalHorizon] = useState<Goal['horizon']>('short-term');
  const [goalDeadline, setGoalDeadline] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  );
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({});

  // Habits state
  const [habitTitle, setHabitTitle] = useState('');
  const [habitCadence, setHabitCadence] = useState<Habit['cadence']>('daily');
  const [habitTime, setHabitTime] = useState('08:30');

  // Tasks state
  const [taskInput, setTaskInput] = useState('');
  const [taskDate, setTaskDate] = useState(todayKey);
  const [taskTime, setTaskTime] = useState('18:00');
  const [taskRecurrence, setTaskRecurrence] = useState<TaskRecurrence>('none');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('medium');
  const [taskFilter, setTaskFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [showCalendar, setShowCalendar] = useState(false);

  // Journal state
  const [journalTitle, setJournalTitle] = useState('');
  const [journalMood, setJournalMood] = useState<MoodOption>('calm');
  const [journalGratitude, setJournalGratitude] = useState('');
  const [journalBody, setJournalBody] = useState('');
  const [journalSearch, setJournalSearch] = useState('');

  // Communication scenario state
  const [scenario, setScenario] = useState('');

  // Weekly reflection state
  const [refWell, setRefWell] = useState('');
  const [refImprove, setRefImprove] = useState('');
  const [refLearned, setRefLearned] = useState('');
  const [refNext, setRefNext] = useState('');

  const handleGoalCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    onAddGoal({
      title: goalTitle.trim(),
      description: goalDesc.trim() || 'Focused milestone plan',
      horizon: goalHorizon,
      category: 'Personal',
      deadline: goalDeadline,
      milestones: [],
      reviewNote: '',
    });
    setGoalTitle('');
    setGoalDesc('');
  };

  const handleHabitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitTitle.trim()) return;
    onAddHabit({
      title: habitTitle.trim(),
      cadence: habitCadence,
      targetTime: habitTime,
      category: 'Routine',
    });
    setHabitTitle('');
  };

  const handleTaskCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    const parsed = parseNaturalTask(taskInput);
    onAddTask({
      title: parsed.title,
      dueDate: parsed.dueDate || taskDate,
      dueTime: parsed.dueTime || taskTime,
      recurrence: parsed.recurrence !== 'none' ? parsed.recurrence : taskRecurrence,
      priority: parsed.priority !== 'medium' ? parsed.priority : taskPriority,
      reminderEnabled: true,
    });
    setTaskInput('');
  };

  const handleJournalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalBody.trim()) return;
    onAddJournalEntry({
      date: todayKey,
      title: journalTitle.trim() || `Reflection · ${todayKey}`,
      mood: journalMood,
      gratitude: journalGratitude
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      content: journalBody.trim(),
      reflectionPrompt: REFLECTION_PROMPTS[new Date().getDate() % REFLECTION_PROMPTS.length],
    });
    setJournalTitle('');
    setJournalGratitude('');
    setJournalBody('');
  };

  const handleWeeklyReflectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refWell.trim() && !refNext.trim()) return;
    onAddWeeklyReflection({
      wentWell: refWell.trim(),
      toImprove: refImprove.trim(),
      learned: refLearned.trim(),
      nextFocus: refNext.trim(),
    });
    setRefWell('');
    setRefImprove('');
    setRefLearned('');
    setRefNext('');
  };

  const filteredTasks = tasks.filter((t) => {
    if (taskFilter === 'pending') return !t.completed;
    if (taskFilter === 'completed') return t.completed;
    return true;
  });

  const filteredJournal = journalEntries.filter(
    (entry) =>
      entry.title.toLowerCase().includes(journalSearch.toLowerCase()) ||
      entry.content.toLowerCase().includes(journalSearch.toLowerCase()) ||
      entry.mood.toLowerCase().includes(journalSearch.toLowerCase())
  );

  // Current month calendar cells
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay();
  const calendarCells = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="space-y-6 aura-enter">
      <div>
        <h1 className="text-2xl sm:text-3xl font-medium tracking-tight">My Growth</h1>
        <p className="mt-1 text-sm text-[#575B75] dark:text-[#B8B3CF]">
          Goals, daily habits, smart tasks, private journal, and practical interpersonal skills.
        </p>
      </div>

      {/* Clean segmented navigation bar */}
      <div className="flex items-center gap-1 p-1 rounded-2xl bg-[#EFECE3] dark:bg-[#13162B] w-full sm:w-fit overflow-x-auto">
        {SUB_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChangeSubTab(tab.id)}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeSubTab === tab.id
                ? 'bg-white dark:bg-[#232746] text-[#13162B] dark:text-[#F5F2EA] shadow-xs'
                : 'text-[#575B75] dark:text-[#B8B3CF] hover:text-[#13162B] dark:hover:text-[#F5F2EA]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* GOALS */}
      {activeSubTab === 'goals' && (
        <div className="space-y-6">
          <form onSubmit={handleGoalCreate} className="aura-surface rounded-3xl p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-medium">Add a goal</h2>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="Goal title (e.g. Build portfolio project)"
                aria-label="Goal title"
                className="sm:col-span-6 min-h-[42px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3.5 text-sm"
              />
              <select
                value={goalHorizon}
                onChange={(e) => setGoalHorizon(e.target.value as Goal['horizon'])}
                aria-label="Goal horizon"
                className="sm:col-span-3 min-h-[42px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-white dark:bg-[#0B0D1C] px-3 text-xs"
              >
                <option value="short-term">Short-term</option>
                <option value="long-term">Long-term</option>
              </select>
              <input
                type="date"
                value={goalDeadline}
                onChange={(e) => setGoalDeadline(e.target.value)}
                aria-label="Goal deadline"
                className="sm:col-span-3 min-h-[42px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-white dark:bg-[#0B0D1C] px-3 text-xs"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={goalDesc}
                onChange={(e) => setGoalDesc(e.target.value)}
                placeholder="Short description of what success looks like..."
                aria-label="Goal description"
                className="flex-1 min-h-[42px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3.5 text-sm"
              />
              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create goal</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {goals.map((goal) => {
              const doneCount = goal.milestones.filter((m) => m.completed).length;
              const pct = goal.milestones.length ? Math.round((doneCount / goal.milestones.length) * 100) : 0;
              return (
                <article key={goal.id} className="aura-surface rounded-3xl p-5 sm:p-6 flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#5B4BE0] dark:text-[#C4B8FF] font-medium capitalize">
                        {goal.horizon}
                        <span aria-hidden="true"> · </span>
                        Due {goal.deadline}
                      </p>
                      <h3 className="mt-1 text-xl font-medium">{goal.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteGoal(goal.id)}
                      aria-label={`Delete goal ${goal.title}`}
                      className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#6A6E88] hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-[#575B75] dark:text-[#B8B3CF] leading-relaxed">{goal.description}</p>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs tabular-nums">
                      <span className="text-[#575B75] dark:text-[#B8B3CF]">Milestones</span>
                      <span className="font-medium">{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#ECE8DF] dark:bg-[#232746] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#8B7CF6] to-[#E8C98F]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="divide-y divide-[#ECE8DF] dark:divide-[#B6AFE0]/10">
                    {goal.milestones.map((ms) => (
                      <button
                        key={ms.id}
                        type="button"
                        onClick={() => onToggleMilestone(goal.id, ms.id)}
                        className="w-full py-2.5 flex items-center gap-2.5 text-left text-sm cursor-pointer"
                      >
                        {ms.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-[#5B4BE0] dark:text-[#C4B8FF] shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#8E89A8] shrink-0" />
                        )}
                        <span className={ms.completed ? 'line-through text-[#888B9F]' : ''}>{ms.title}</span>
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const val = milestoneInputs[goal.id]?.trim();
                      if (!val) return;
                      onAddMilestone(goal.id, val);
                      setMilestoneInputs((p) => ({ ...p, [goal.id]: '' }));
                    }}
                    className="flex gap-2 mt-auto"
                  >
                    <input
                      type="text"
                      value={milestoneInputs[goal.id] || ''}
                      onChange={(e) => setMilestoneInputs((p) => ({ ...p, [goal.id]: e.target.value }))}
                      placeholder="Add milestone..."
                      aria-label={`Add milestone for ${goal.title}`}
                      className="flex-1 min-w-0 min-h-[38px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/16 bg-transparent px-3 text-xs"
                    />
                    <button
                      type="submit"
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#13162B] dark:bg-[#F5F2EA] text-[#F5F2EA] dark:text-[#0B0D1C] text-xs font-medium cursor-pointer"
                    >
                      Add
                    </button>
                  </form>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* HABITS */}
      {activeSubTab === 'habits' && (
        <div className="space-y-6">
          <form onSubmit={handleHabitCreate} className="aura-surface rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={habitTitle}
              onChange={(e) => setHabitTitle(e.target.value)}
              placeholder="New habit (e.g. 20-minute evening walk)"
              aria-label="New habit title"
              className="flex-1 min-h-[42px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3.5 text-sm"
            />
            <select
              value={habitCadence}
              onChange={(e) => setHabitCadence(e.target.value as Habit['cadence'])}
              aria-label="Habit frequency"
              className="min-h-[42px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-white dark:bg-[#0B0D1C] px-3 text-xs"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
            <input
              type="time"
              value={habitTime}
              onChange={(e) => setHabitTime(e.target.value)}
              aria-label="Target time"
              className="min-h-[42px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-white dark:bg-[#0B0D1C] px-3 text-xs"
            />
            <button
              type="submit"
              className="min-h-[42px] px-5 rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add habit</span>
            </button>
          </form>

          <div className="aura-surface rounded-3xl p-5 sm:p-6 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#ECE8DF] dark:border-[#B6AFE0]/12 text-xs text-[#575B75] dark:text-[#B8B3CF]">
                  <th className="py-3 pr-4 font-medium">Habit</th>
                  {last7Days.map((d) => (
                    <th key={d} className="py-3 px-2 font-medium text-center tabular-nums">
                      {d.slice(8)}
                    </th>
                  ))}
                  <th className="py-3 pl-4 font-medium text-right">Streak</th>
                  <th className="py-3 w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE8DF] dark:divide-[#B6AFE0]/10">
                {habits.map((habit) => {
                  const streak = calculateHabitStreak(habit.completedDates, todayKey);
                  return (
                    <tr key={habit.id}>
                      <td className="py-3.5 pr-4">
                        <p className="text-sm font-medium">{habit.title}</p>
                        <p className="text-xs text-[#575B75] dark:text-[#B8B3CF] capitalize">
                          {habit.cadence} <span aria-hidden="true">·</span> {habit.targetTime}
                        </p>
                      </td>
                      {last7Days.map((day) => {
                        const checked = habit.completedDates.includes(day);
                        return (
                          <td key={day} className="py-3 px-2 text-center">
                            <button
                              type="button"
                              onClick={() => onToggleHabitDate(habit.id, day)}
                              aria-label={`${habit.title} on ${day}: ${checked ? 'completed' : 'not completed'}`}
                              className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${
                                checked
                                  ? 'bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white'
                                  : 'bg-[#EFECE3] dark:bg-[#1E223D] text-transparent hover:border hover:border-[#8B7CF6]'
                              }`}
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          </td>
                        );
                      })}
                      <td className="py-3 pl-4 text-right text-sm font-mono tabular-nums font-medium">
                        {streak}d
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteHabit(habit.id)}
                          aria-label={`Delete habit ${habit.title}`}
                          className="p-1.5 text-[#6A6E88] hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TASKS & CALENDAR */}
      {activeSubTab === 'tasks' && (
        <div className="space-y-6">
          <form onSubmit={handleTaskCreate} className="aura-surface rounded-3xl p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-medium">Add task or reminder</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                placeholder='Natural text works, e.g. "Prepare presentation next Monday at 9 AM"'
                aria-label="Task description"
                className="flex-1 min-h-[42px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3.5 text-sm"
              />
              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                Save task
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input
                type="date"
                value={taskDate}
                onChange={(e) => setTaskDate(e.target.value)}
                aria-label="Default task date"
                className="min-h-[38px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-white dark:bg-[#0B0D1C] px-3 text-xs"
              />
              <input
                type="time"
                value={taskTime}
                onChange={(e) => setTaskTime(e.target.value)}
                aria-label="Default task time"
                className="min-h-[38px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-white dark:bg-[#0B0D1C] px-3 text-xs"
              />
              <select
                value={taskRecurrence}
                onChange={(e) => setTaskRecurrence(e.target.value as TaskRecurrence)}
                aria-label="Default recurrence"
                className="min-h-[38px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-white dark:bg-[#0B0D1C] px-3 text-xs"
              >
                <option value="none">One-time</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                aria-label="Default priority"
                className="min-h-[38px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-white dark:bg-[#0B0D1C] px-3 text-xs"
              >
                <option value="high">High priority</option>
                <option value="medium">Medium priority</option>
                <option value="low">Low priority</option>
              </select>
            </div>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFECE3] dark:bg-[#13162B]">
              {(['all', 'pending', 'completed'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setTaskFilter(f)}
                  className={`min-h-[34px] px-3.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                    taskFilter === f
                      ? 'bg-white dark:bg-[#232746] text-[#13162B] dark:text-[#F5F2EA]'
                      : 'text-[#575B75] dark:text-[#B8B3CF]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowCalendar((s) => !s)}
              className="min-h-[38px] px-3.5 rounded-xl aura-surface text-xs font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>{showCalendar ? 'Hide calendar' : 'Calendar view'}</span>
            </button>
          </div>

          {showCalendar && (
            <div className="aura-surface rounded-3xl p-5">
              <h3 className="text-sm font-medium mb-3">
                {now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
              </h3>
              <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] text-[#575B75] dark:text-[#B8B3CF] mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {calendarCells.map((day, idx) => {
                  if (!day) return <div key={`empty-${idx}`} className="h-12" />;
                  const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const dayCount = tasks.filter((t) => t.dueDate === key).length;
                  const isToday = key === todayKey;
                  return (
                    <div
                      key={key}
                      className={`h-12 rounded-xl border text-xs p-1.5 flex flex-col justify-between ${
                        isToday
                          ? 'border-[#5B4BE0] dark:border-[#8B7CF6] bg-[#5B4BE0]/10'
                          : 'border-[#ECE8DF] dark:border-[#B6AFE0]/10'
                      }`}
                    >
                      <span className="tabular-nums font-medium">{day}</span>
                      {dayCount > 0 && (
                        <span className="text-[10px] text-[#5B4BE0] dark:text-[#C4B8FF] tabular-nums">
                          {dayCount} due
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="aura-surface rounded-3xl p-5 sm:p-6 divide-y divide-[#ECE8DF] dark:divide-[#B6AFE0]/10">
            {filteredTasks.length === 0 ? (
              <p className="py-6 text-sm text-[#575B75] dark:text-[#B8B3CF] text-center">No tasks match this filter.</p>
            ) : (
              filteredTasks.map((task) => (
                <div key={task.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={`Toggle task ${task.title}`}
                      className="text-[#5B4BE0] dark:text-[#C4B8FF] mt-0.5 cursor-pointer"
                    >
                      {task.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5 opacity-70" />}
                    </button>
                    <div className="min-w-0">
                      <p className={`text-sm font-medium ${task.completed ? 'line-through text-[#888B9F]' : ''}`}>
                        {task.title}
                      </p>
                      <p className="text-xs text-[#575B75] dark:text-[#B8B3CF] tabular-nums mt-0.5">
                        {task.dueDate} at {task.dueTime}
                        <span aria-hidden="true"> · </span>
                        {task.priority} priority
                        {task.recurrence !== 'none' && ` · ${task.recurrence}`}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Delete task ${task.title}`}
                    className="p-2 text-[#6A6E88] hover:text-rose-500 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {reminderHistory.length > 0 && (
            <div className="aura-surface rounded-3xl p-5 sm:p-6">
              <h3 className="text-sm font-medium mb-2">Reminder History</h3>
              <div className="divide-y divide-[#ECE8DF] dark:divide-[#B6AFE0]/10 text-xs">
                {reminderHistory.map((item) => (
                  <div key={item.id} className="py-2 flex items-center justify-between gap-2">
                    <span className="truncate">{item.taskTitle}</span>
                    <span className="text-[#575B75] dark:text-[#B8B3CF] tabular-nums shrink-0">
                      {item.scheduledFor} · {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* JOURNAL */}
      {activeSubTab === 'journal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleJournalSubmit} className="lg:col-span-5 aura-surface rounded-3xl p-5 sm:p-6 space-y-4 h-fit">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-medium">Private Journal Entry</h2>
                <p className="text-xs text-[#575B75] dark:text-[#B8B3CF] mt-1">
                  Prompt: {REFLECTION_PROMPTS[new Date().getDate() % REFLECTION_PROMPTS.length]}
                </p>
              </div>
            </div>

            <input
              type="text"
              value={journalTitle}
              onChange={(e) => setJournalTitle(e.target.value)}
              placeholder="Title (optional)"
              aria-label="Journal entry title"
              className="w-full min-h-[42px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3.5 text-sm"
            />

            <div>
              <p className="text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] mb-2">Mood check-in</p>
              <div className="flex flex-wrap gap-1.5">
                {MOODS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setJournalMood(m)}
                    className={`min-h-[34px] px-3 rounded-lg text-xs capitalize border cursor-pointer ${
                      journalMood === m
                        ? 'bg-[#5B4BE0] dark:bg-[#8B7CF6] border-transparent text-white'
                        : 'border-[#DDD7CB] dark:border-[#B6AFE0]/18 text-[#575B75] dark:text-[#B8B3CF]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={5}
              value={journalBody}
              onChange={(e) => setJournalBody(e.target.value)}
              placeholder="Write freely about your day, feelings, or what you noticed..."
              aria-label="Journal entry body"
              className="w-full rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3.5 py-2.5 text-sm resize-none"
            />

            <textarea
              rows={2}
              value={journalGratitude}
              onChange={(e) => setJournalGratitude(e.target.value)}
              placeholder="One or two things you're grateful for (one per line)..."
              aria-label="Gratitude notes"
              className="w-full rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3.5 py-2 text-xs resize-none"
            />

            <label className="flex items-center justify-between gap-3 text-xs text-[#575B75] dark:text-[#B8B3CF] cursor-pointer">
              <span>Allow AURA Companion to reference journal entries</span>
              <input
                type="checkbox"
                checked={allowJournalContext}
                onChange={(e) => onToggleAllowJournalContext(e.target.checked)}
                className="w-4 h-4 accent-[#5B4BE0]"
              />
            </label>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-sm font-medium cursor-pointer"
            >
              Save entry
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7E829B]" />
              <input
                type="text"
                value={journalSearch}
                onChange={(e) => setJournalSearch(e.target.value)}
                placeholder="Search journal entries or moods..."
                aria-label="Search journal"
                className="w-full min-h-[42px] rounded-xl aura-surface pl-10 pr-4 text-sm"
              />
            </div>

            {filteredJournal.length === 0 ? (
              <div className="aura-surface rounded-3xl p-8 text-center text-sm text-[#575B75] dark:text-[#B8B3CF]">
                No journal entries found.
              </div>
            ) : (
              filteredJournal.map((entry) => (
                <article key={entry.id} className="aura-surface rounded-3xl p-5 sm:p-6 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#5B4BE0] dark:text-[#C4B8FF] capitalize">
                        {entry.date} <span aria-hidden="true">·</span> Feeling {entry.mood}
                      </p>
                      <h3 className="mt-1 text-lg font-medium">{entry.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteJournalEntry(entry.id)}
                      aria-label={`Delete journal entry ${entry.title}`}
                      className="p-2 text-[#6A6E88] hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-[#4A4E69] dark:text-[#D5D0E6] leading-relaxed whitespace-pre-wrap">
                    {entry.content}
                  </p>
                  {entry.gratitude.length > 0 && (
                    <div className="pt-2 border-t border-[#ECE8DF] dark:border-[#B6AFE0]/10 text-xs text-[#575B75] dark:text-[#B8B3CF]">
                      Gratitude: {entry.gratitude.join(' · ')}
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {/* RELATIONSHIPS & COMMUNICATION */}
      {activeSubTab === 'relationships' && (
        <div className="space-y-6">
          <div className="aura-surface rounded-3xl p-5 sm:p-6 space-y-3">
            <h2 className="text-lg font-medium">Talk through a communication situation</h2>
            <p className="text-xs text-[#575B75] dark:text-[#B8B3CF] leading-relaxed">
              Describe a conversation, disagreement, or boundary you want to handle calmly. AURA offers balanced perspectives without encouraging manipulation or control.
            </p>
            <textarea
              rows={3}
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              placeholder="Describe what happened and what outcome you'd hope for..."
              aria-label="Communication situation"
              className="w-full rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3.5 py-2.5 text-sm resize-none"
            />
            <button
              type="button"
              onClick={() =>
                onOpenRelationshipMentor(
                  scenario.trim() ||
                    'Help me prepare for a calm, honest conversation about expectations with a teammate.'
                )
              }
              className="min-h-[42px] px-5 rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-xs font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Discuss with AURA Mentor</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {RELATIONSHIP_GUIDES.map((g) => (
              <article key={g.id} className="aura-surface rounded-3xl p-5 sm:p-6 space-y-3">
                <h3 className="text-lg font-medium">{g.topic}</h3>
                <p className="text-sm text-[#575B75] dark:text-[#B8B3CF] leading-relaxed">{g.summary}</p>
                <ul className="space-y-1.5 text-xs text-[#13162B] dark:text-[#E5E2DC] list-disc pl-4">
                  {g.healthyApproach.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
                <div className="pt-2 border-t border-[#ECE8DF] dark:border-[#B6AFE0]/10 space-y-1.5 text-xs">
                  <p className="text-[#575B75] dark:text-[#B8B3CF]">
                    <strong className="text-[#13162B] dark:text-[#F5F2EA]">Try saying:</strong> {g.examplePhrase}
                  </p>
                  <p className="text-[#575B75] dark:text-[#B8B3CF]">
                    <strong className="text-[#13162B] dark:text-[#F5F2EA]">Watch out for:</strong> {g.avoidPattern}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* SELF-IMPROVEMENT SKILLS & WEEKLY REVIEW */}
      {activeSubTab === 'skills' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SKILL_GUIDES.map((skill) => {
              const done = completedSkillIds.includes(skill.id);
              return (
                <article key={skill.id} className="aura-surface rounded-3xl p-5 flex flex-col gap-3">
                  <h3 className="text-lg font-medium">{skill.title}</h3>
                  <p className="text-sm text-[#575B75] dark:text-[#B8B3CF] leading-relaxed">{skill.summary}</p>
                  <p className="text-xs font-medium text-[#5B4BE0] dark:text-[#C4B8FF]">
                    Principle: {skill.keyPrinciple}
                  </p>
                  <p className="text-xs text-[#4A4E69] dark:text-[#D5D0E6] bg-[#F4F1EA] dark:bg-[#191D36] rounded-xl p-3">
                    Practice: {skill.practiceStep}
                  </p>
                  <button
                    type="button"
                    onClick={() => onToggleSkillComplete(skill.id)}
                    className={`mt-auto min-h-[40px] rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      done
                        ? 'bg-[#5B4BE0]/12 dark:bg-[#8B7CF6]/20 text-[#4B3CC4] dark:text-[#E5DFFF]'
                        : 'border border-[#DDD7CB] dark:border-[#B6AFE0]/20 hover:border-[#8B7CF6]'
                    }`}
                  >
                    {done && <Check className="w-3.5 h-3.5" />}
                    <span>{done ? 'Practiced' : 'Mark practice complete'}</span>
                  </button>
                </article>
              );
            })}
          </div>

          {/* Weekly Review Form */}
          <form onSubmit={handleWeeklyReflectionSubmit} className="aura-surface rounded-3xl p-5 sm:p-6 space-y-4">
            <h2 className="text-xl font-medium">Weekly Reflection</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] mb-1">
                  What went well?
                </label>
                <textarea
                  rows={2}
                  value={refWell}
                  onChange={(e) => setRefWell(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3 py-2 text-sm resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] mb-1">
                  What could be improved?
                </label>
                <textarea
                  rows={2}
                  value={refImprove}
                  onChange={(e) => setRefImprove(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3 py-2 text-sm resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] mb-1">
                  What did I learn?
                </label>
                <textarea
                  rows={2}
                  value={refLearned}
                  onChange={(e) => setRefLearned(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3 py-2 text-sm resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#575B75] dark:text-[#B8B3CF] mb-1">
                  What should I focus on next?
                </label>
                <textarea
                  rows={2}
                  value={refNext}
                  onChange={(e) => setRefNext(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3 py-2 text-sm resize-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="min-h-[42px] px-5 rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-xs font-medium cursor-pointer"
            >
              Save weekly review
            </button>

            {weeklyReflections.length > 0 && (
              <div className="pt-4 border-t border-[#ECE8DF] dark:border-[#B6AFE0]/10 space-y-3">
                {weeklyReflections.map((r) => (
                  <div key={r.id} className="text-xs text-[#575B75] dark:text-[#B8B3CF] space-y-1">
                    <p className="font-medium text-[#13162B] dark:text-[#F5F2EA]">{r.date}</p>
                    <p>Went well: {r.wentWell}</p>
                    <p>Next focus: {r.nextFocus}</p>
                  </div>
                ))}
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  );
};
