import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDailyProgress,
  calculateHabitStreak,
  calculateQuizScore,
  parseNaturalTask,
  retrieveRelevantMemories,
} from './auraLogic';
import type { Habit, MemoryItem, QuizQuestion, TaskItem } from '../types/aura';

test('parseNaturalTask extracts recurring evening SQL reminder and high priority', () => {
  const ref = new Date(2026, 11, 29); // Tuesday, Dec 29 2026
  const res = parseNaturalTask('I have a DBMS exam next Friday. Remind me to revise SQL every evening.', ref);
  assert.equal(res.recurrence, 'daily');
  assert.equal(res.priority, 'high');
  assert.equal(res.dueTime, '19:00');
  assert.ok(res.dueDate.length === 10);
  assert.ok(res.title.toLowerCase().includes('sql'));
});

test('parseNaturalTask identifies missing fields when no date or time is supplied', () => {
  const ref = new Date(2026, 11, 29);
  const res = parseNaturalTask('Read two chapters of clean architecture', ref);
  assert.deepEqual(res.missingFields, ['dueDate', 'dueTime']);
  assert.ok(res.missingInfoQuestion.length > 0);
});

test('calculateHabitStreak counts consecutive days ending today or yesterday', () => {
  assert.equal(calculateHabitStreak(['2026-12-27', '2026-12-28', '2026-12-29'], '2026-12-29'), 3);
  assert.equal(calculateHabitStreak(['2026-12-26', '2026-12-27', '2026-12-28'], '2026-12-29'), 3);
  assert.equal(calculateHabitStreak(['2026-12-25', '2026-12-26'], '2026-12-29'), 0);
});

test('calculateDailyProgress computes weighted average across tasks, habits, and quiz', () => {
  const tasks: TaskItem[] = [
    {
      id: 't1',
      title: 'A',
      dueDate: '2026-12-29',
      dueTime: '10:00',
      recurrence: 'none',
      priority: 'medium',
      completed: true,
      reminderEnabled: false,
      createdAt: '2026-12-29',
    },
    {
      id: 't2',
      title: 'B',
      dueDate: '2026-12-29',
      dueTime: '15:00',
      recurrence: 'none',
      priority: 'medium',
      completed: false,
      reminderEnabled: false,
      createdAt: '2026-12-29',
    },
  ];
  const habits: Habit[] = [
    {
      id: 'h1',
      title: 'Read',
      cadence: 'daily',
      targetTime: '08:00',
      category: 'Learning',
      completedDates: ['2026-12-29'],
      createdAt: '2026-12-01',
    },
  ];
  const progress = calculateDailyProgress(tasks, habits, '2026-12-29', false);
  assert.equal(progress.tasksCompleted, 1);
  assert.equal(progress.tasksTotal, 2);
  assert.equal(progress.habitsCompleted, 1);
  assert.equal(progress.overallPercent, 50); // avg(0.5, 1, 0) = 0.5
});

test('retrieveRelevantMemories prioritizes matching keywords', () => {
  const memories: MemoryItem[] = [
    {
      id: 'm1',
      category: 'academic',
      content: 'Preparing for DBMS indexing and SQL normalization exam.',
      sensitive: false,
      source: 'user',
      createdAt: '2026-12-01',
      updatedAt: '2026-12-01',
    },
    {
      id: 'm2',
      category: 'habit',
      content: 'Enjoys morning walks before opening the laptop.',
      sensitive: false,
      source: 'user',
      createdAt: '2026-12-02',
      updatedAt: '2026-12-02',
    },
  ];
  const found = retrieveRelevantMemories(memories, 'Can you quiz me on SQL normalization?');
  assert.equal(found[0]?.id, 'm1');
});

test('calculateQuizScore grades responses accurately', () => {
  const qs: QuizQuestion[] = [
    {
      id: 'q1',
      subject: 'Science',
      difficulty: 'Foundational',
      question: 'Q1',
      options: ['A', 'B'],
      correctIndex: 1,
      explanation: 'Because B',
      sourceLabel: 'NASA',
      sourceUrl: 'https://nasa.gov',
    },
    {
      id: 'q2',
      subject: 'History',
      difficulty: 'Foundational',
      question: 'Q2',
      options: ['A', 'B'],
      correctIndex: 0,
      explanation: 'Because A',
      sourceLabel: 'Britannica',
      sourceUrl: 'https://britannica.com',
    },
  ];
  assert.deepEqual(calculateQuizScore(qs, { q1: 1, q2: 1 }), { score: 1, total: 2, percentage: 50 });
});
