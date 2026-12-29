import type {
  Habit,
  MemoryItem,
  QuizQuestion,
  TaskItem,
  TaskPriority,
  TaskRecurrence,
} from '../types/aura';

export interface ParsedTaskResult {
  title: string;
  dueDate: string;
  dueTime: string;
  recurrence: TaskRecurrence;
  priority: TaskPriority;
  missingFields: Array<'dueDate' | 'dueTime'>;
  missingInfoQuestion: string;
}

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatGreeting(date: Date, name?: string): { greeting: string; dayLabel: string; dateLabel: string } {
  const hour = date.getHours();
  let prefix = 'Good evening';
  if (hour < 12) prefix = 'Good morning';
  else if (hour < 17) prefix = 'Good afternoon';

  const cleanName = name?.trim();
  const greeting = cleanName ? `${prefix}, ${cleanName}` : prefix;
  const dayLabel = date.toLocaleDateString(undefined, { weekday: 'long' });
  const dateLabel = date.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
  return { greeting, dayLabel, dateLabel };
}

export function parseNaturalTask(rawInput: string, referenceDate: Date = new Date()): ParsedTaskResult {
  const input = rawInput.trim();
  const lower = input.toLowerCase();

  let recurrence: TaskRecurrence = 'none';
  if (/\b(every\s+day|daily|every\s+morning|every\s+evening|every\s+night)\b/.test(lower)) {
    recurrence = 'daily';
  } else if (/\b(every\s+week|weekly|every\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday))\b/.test(lower)) {
    recurrence = 'weekly';
  }

  let priority: TaskPriority = 'medium';
  if (/\b(urgent|asap|exam|deadline|important|critical|final|interview)\b/.test(lower)) {
    priority = 'high';
  } else if (/\b(whenever|optional|low\s+priority|someday|maybe)\b/.test(lower)) {
    priority = 'low';
  }

  // Date extraction
  let dueDate = '';
  const targetDate = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());

  const isoMatch = input.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (isoMatch) {
    dueDate = isoMatch[1];
  } else if (/\btoday\b|\btonight\b|\bthis\s+(morning|afternoon|evening)\b/.test(lower)) {
    dueDate = toLocalDateKey(targetDate);
  } else if (/\btomorrow\b/.test(lower)) {
    targetDate.setDate(targetDate.getDate() + 1);
    dueDate = toLocalDateKey(targetDate);
  } else if (recurrence === 'daily') {
    dueDate = toLocalDateKey(targetDate);
  } else {
    const weekdayMatch = lower.match(/\b(next\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/);
    if (weekdayMatch) {
      const isNext = Boolean(weekdayMatch[1]);
      const targetIdx = WEEKDAYS.indexOf(weekdayMatch[2]);
      const currentIdx = targetDate.getDay();
      let delta = (targetIdx - currentIdx + 7) % 7;
      if (delta === 0 || isNext) {
        if (delta === 0) delta = 7;
        else if (isNext && delta < 7) delta += 7;
      }
      targetDate.setDate(targetDate.getDate() + delta);
      dueDate = toLocalDateKey(targetDate);
    }
  }

  // Time extraction
  let dueTime = '';
  const explicitTimeMatch = lower.match(/\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/);
  const time24Match = !explicitTimeMatch ? lower.match(/\b(?:at\s+)?([01]?\d|2[0-3]):([0-5]\d)\b/) : null;

  if (explicitTimeMatch) {
    let hour = Number(explicitTimeMatch[1]);
    const minute = Number(explicitTimeMatch[2] || '0');
    const meridiem = explicitTimeMatch[3];
    if (meridiem === 'pm' && hour < 12) hour += 12;
    if (meridiem === 'am' && hour === 12) hour = 0;
    if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
      dueTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    }
  } else if (time24Match) {
    dueTime = `${String(Number(time24Match[1])).padStart(2, '0')}:${time24Match[2]}`;
  } else if (/\bmorning\b/.test(lower)) {
    dueTime = '08:30';
  } else if (/\bafternoon\b/.test(lower)) {
    dueTime = '14:00';
  } else if (/\bevening\b/.test(lower)) {
    dueTime = '19:00';
  } else if (/\bnight\b|\btonight\b/.test(lower)) {
    dueTime = '21:00';
  }

  // Clean title
  let cleanTitle = input
    .replace(/\bremind me to\b/gi, '')
    .replace(/\bremind me\b/gi, '')
    .replace(/\bevery\s+(day|morning|evening|night|week|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, '')
    .replace(/\b(next\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/gi, '')
    .replace(/\b(today|tomorrow|tonight|daily|weekly)\b/gi, '')
    .replace(/\bat\s+\d{1,2}(:\d{2})?\s*(am|pm)?\b/gi, '')
    .replace(/\b\d{1,2}:\d{2}\b/g, '')
    .replace(/\bthis\s+(morning|afternoon|evening)\b/gi, '')
    .replace(/\bin\s+the\s+(morning|afternoon|evening)\b/gi, '')
    .replace(/\b\d{4}-\d{2}-\d{2}\b/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s,.:;-]+|[\s,.:;-]+$/g, '')
    .trim();

  if (!cleanTitle) {
    cleanTitle = input;
  } else {
    cleanTitle = cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1);
  }

  const missingFields: Array<'dueDate' | 'dueTime'> = [];
  if (!dueDate) missingFields.push('dueDate');
  if (!dueTime) missingFields.push('dueTime');

  let missingInfoQuestion = '';
  if (missingFields.length === 2) {
    missingInfoQuestion = 'When would you like to schedule this date and reminder time?';
  } else if (missingFields.includes('dueDate')) {
    missingInfoQuestion = 'Which day should I set this reminder for?';
  } else if (missingFields.includes('dueTime')) {
    missingInfoQuestion = 'What time works best for this reminder?';
  }

  return {
    title: cleanTitle,
    dueDate,
    dueTime,
    recurrence,
    priority,
    missingFields,
    missingInfoQuestion,
  };
}

export function calculateHabitStreak(completedDates: string[], todayKey: string = toLocalDateKey()): number {
  if (!completedDates.length) return 0;
  const set = new Set(completedDates);
  const [y, m, d] = todayKey.split('-').map(Number);
  const cursor = new Date(y, m - 1, d);

  // If today isn't logged yet, allow streak ending yesterday to remain active
  if (!set.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!set.has(toLocalDateKey(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (set.has(toLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function calculateDailyProgress(
  tasks: TaskItem[],
  habits: Habit[],
  todayKey: string,
  quizCompletedToday: boolean
): {
  overallPercent: number;
  tasksCompleted: number;
  tasksTotal: number;
  habitsCompleted: number;
  habitsTotal: number;
  quizDone: boolean;
} {
  const todayTasks = tasks.filter((t) => t.dueDate === todayKey || (!t.completed && t.recurrence === 'daily'));
  const tasksTotal = todayTasks.length;
  const tasksCompleted = todayTasks.filter((t) => t.completed).length;

  const dailyHabits = habits.filter((h) => h.cadence === 'daily');
  const habitsTotal = dailyHabits.length;
  const habitsCompleted = dailyHabits.filter((h) => h.completedDates.includes(todayKey)).length;

  const segments: number[] = [];
  if (tasksTotal > 0) segments.push(tasksCompleted / tasksTotal);
  if (habitsTotal > 0) segments.push(habitsCompleted / habitsTotal);
  segments.push(quizCompletedToday ? 1 : 0);

  const overallPercent =
    segments.length > 0 ? Math.round((segments.reduce((acc, v) => acc + v, 0) / segments.length) * 100) : 0;

  return {
    overallPercent,
    tasksCompleted,
    tasksTotal,
    habitsCompleted,
    habitsTotal,
    quizDone: quizCompletedToday,
  };
}

export function retrieveRelevantMemories(memories: MemoryItem[], query: string, limit = 5): MemoryItem[] {
  if (!memories.length) return [];
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);

  if (tokens.length === 0) {
    return memories.slice(0, limit);
  }

  const scored = memories.map((memory) => {
    const text = `${memory.category} ${memory.content}`.toLowerCase();
    let score = 0;
    for (const token of tokens) {
      if (text.includes(token)) {
        score += 2;
      }
    }
    if (memory.category === 'goal' || memory.category === 'project') {
      score += 0.5;
    }
    return { memory, score };
  });

  scored.sort((a, b) => b.score - a.score || b.memory.updatedAt.localeCompare(a.memory.updatedAt));
  return scored.filter((s) => s.score > 0).slice(0, limit).map((s) => s.memory);
}

export function calculateQuizScore(
  questions: QuizQuestion[],
  selectedAnswers: Record<string, number>
): { score: number; total: number; percentage: number } {
  const total = questions.length;
  if (total === 0) return { score: 0, total: 0, percentage: 0 };
  let score = 0;
  for (const q of questions) {
    if (selectedAnswers[q.id] === q.correctIndex) {
      score += 1;
    }
  }
  return {
    score,
    total,
    percentage: Math.round((score / total) * 100),
  };
}

export function getLastNDays(count: number, endDate: Date = new Date()): string[] {
  const days: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate() - i);
    days.push(toLocalDateKey(d));
  }
  return days;
}
