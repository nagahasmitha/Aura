import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { CompanionView } from './components/CompanionView';
import { DiscoverView } from './components/DiscoverView';
import { GrowthView } from './components/GrowthView';
import { HomeView } from './components/HomeView';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ProfileView } from './components/ProfileView';
import { createInitialSeedState } from './data/seedData';
import type {
  AuraAppState,
  ChatMessage,
  CompanionMode,
  DiscoverSubTab,
  Goal,
  GrowthSubTab,
  Habit,
  JournalEntry,
  KnowledgeNote,
  MemoryItem,
  NavTab,
  NotificationPreferences,
  QuizAttempt,
  TaskItem,
  ThemeMode,
  UserProfile,
} from './types/aura';
import { toLocalDateKey } from './utils/auraLogic';

const STORAGE_KEY = 'aura_workspace_state_v1';

function loadInitialState(): AuraAppState {
  const seed = createInitialSeedState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw) as Partial<AuraAppState>;
    return {
      ...seed,
      ...parsed,
      profile: {
        ...seed.profile,
        ...(parsed.profile || {}),
      },
      notifications: {
        ...seed.notifications,
        ...(parsed.notifications || {}),
        browserPermission:
          typeof window !== 'undefined' && 'Notification' in window
            ? Notification.permission
            : 'unsupported',
      },
    };
  } catch {
    return seed;
  }
}

export default function App() {
  const [state, setState] = useState<AuraAppState>(() => loadInitialState());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [growthSubTab, setGrowthSubTab] = useState<GrowthSubTab>('goals');
  const [discoverSubTab, setDiscoverSubTab] = useState<DiscoverSubTab>('feed');
  const [companionSeedPrompt, setCompanionSeedPrompt] = useState<string | null>(null);

  // Support ?autostart=1 to enter main daily space directly
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && !state.profile.onboarded) {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, onboarded: true },
      }));
    }
  }, [state.profile.onboarded]);

  // Persist workspace locally
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  // Sync Tailwind dark class + theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.theme === 'dark' ? '#0B0D1C' : '#FAF8F4');
    }
  }, [state.theme]);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...updates },
    }));
  }, []);

  const handleNavigate = useCallback(
    (
      tab: NavTab,
      options?: { growthTab?: GrowthSubTab; discoverTab?: DiscoverSubTab; prompt?: string }
    ) => {
      if (options?.growthTab) setGrowthSubTab(options.growthTab);
      if (options?.discoverTab) setDiscoverSubTab(options.discoverTab);
      if (options?.prompt) setCompanionSeedPrompt(options.prompt);
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  // Tasks
  const addTask = useCallback((task: Omit<TaskItem, 'id' | 'createdAt' | 'completed'>) => {
    const nowKey = toLocalDateKey();
    setState((prev) => ({
      ...prev,
      tasks: [
        {
          ...task,
          id: `task-${Date.now()}`,
          completed: false,
          createdAt: nowKey,
        },
        ...prev.tasks,
      ],
    }));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  }, []);

  // Habits
  const addHabit = useCallback((habit: Omit<Habit, 'id' | 'createdAt' | 'completedDates'>) => {
    setState((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        {
          ...habit,
          id: `hab-${Date.now()}`,
          completedDates: [],
          createdAt: toLocalDateKey(),
        },
      ],
    }));
  }, []);

  const toggleHabitDate = useCallback((habitId: string, dateKey: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(dateKey);
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== dateKey)
            : [...h.completedDates, dateKey],
        };
      }),
    }));
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== id),
    }));
  }, []);

  // Goals
  const addGoal = useCallback((goal: Omit<Goal, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      goals: [
        { ...goal, id: `goal-${Date.now()}`, createdAt: toLocalDateKey() },
        ...prev.goals,
      ],
    }));
  }, []);

  const deleteGoal = useCallback((id: string) => {
    setState((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== id) }));
  }, []);

  const toggleMilestone = useCallback((goalId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => {
        if (g.id !== goalId) return g;
        return {
          ...g,
          milestones: g.milestones.map((m) =>
            m.id === milestoneId ? { ...m, completed: !m.completed } : m
          ),
        };
      }),
    }));
  }, []);

  const addMilestone = useCallback((goalId: string, title: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => {
        if (g.id !== goalId) return g;
        return {
          ...g,
          milestones: [...g.milestones, { id: `ms-${Date.now()}`, title, completed: false }],
        };
      }),
    }));
  }, []);

  // Journal
  const addJournalEntry = useCallback(
    (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
      const nowIso = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        journalEntries: [
          { ...entry, id: `jr-${Date.now()}`, createdAt: nowIso, updatedAt: nowIso },
          ...prev.journalEntries,
        ],
      }));
    },
    []
  );

  const deleteJournalEntry = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.filter((e) => e.id !== id),
    }));
  }, []);

  // Memories
  const addMemory = useCallback((item: Omit<MemoryItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    const nowKey = toLocalDateKey();
    setState((prev) => ({
      ...prev,
      memories: [
        { ...item, id: `mem-${Date.now()}`, createdAt: nowKey, updatedAt: nowKey },
        ...prev.memories,
      ],
    }));
  }, []);

  const updateMemory = useCallback((id: string, content: string) => {
    const nowKey = toLocalDateKey();
    setState((prev) => ({
      ...prev,
      memories: prev.memories.map((m) =>
        m.id === id ? { ...m, content, updatedAt: nowKey } : m
      ),
    }));
  }, []);

  const deleteMemory = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      memories: prev.memories.filter((m) => m.id !== id),
    }));
  }, []);

  // Conversations
  const createConversation = useCallback((mode: CompanionMode = 'general') => {
    const id = `conv-${Date.now()}`;
    const nowKey = toLocalDateKey();
    setState((prev) => ({
      ...prev,
      activeConversationId: id,
      conversations: [
        {
          id,
          title: 'New conversation',
          mode,
          createdAt: nowKey,
          updatedAt: nowKey,
          messages: [
            {
              id: `msg-${Date.now()}-init`,
              role: 'assistant',
              mode,
              createdAt: new Date().toISOString(),
              content:
                'Ready when you are. Share what is on your mind, and we can break it down together.',
            },
          ],
        },
        ...prev.conversations,
      ],
    }));
    return id;
  }, []);

  const renameConversation = useCallback((id: string, title: string) => {
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) => (c.id === id ? { ...c, title } : c)),
    }));
  }, []);

  const deleteConversation = useCallback((id: string) => {
    setState((prev) => {
      const remaining = prev.conversations.filter((c) => c.id !== id);
      return {
        ...prev,
        conversations: remaining,
        activeConversationId:
          prev.activeConversationId === id ? remaining[0]?.id || '' : prev.activeConversationId,
      };
    });
  }, []);

  const appendMessage = useCallback((conversationId: string, msg: ChatMessage) => {
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) => {
        if (c.id !== conversationId) return c;
        const shouldAutoTitle = c.title === 'New conversation' && msg.role === 'user';
        return {
          ...c,
          title: shouldAutoTitle
            ? msg.content.slice(0, 42) + (msg.content.length > 42 ? '...' : '')
            : c.title,
          updatedAt: toLocalDateKey(),
          messages: [...c.messages, msg],
        };
      }),
    }));
  }, []);

  const updateMessageMemoryStatus = useCallback(
    (conversationId: string, messageId: string, status: 'accepted' | 'dismissed') => {
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) => {
          if (c.id !== conversationId) return c;
          return {
            ...c,
            messages: c.messages.map((m) =>
              m.id === messageId && m.suggestedMemory
                ? { ...m, suggestedMemory: { ...m.suggestedMemory, status } }
                : m
            ),
          };
        }),
      }));
    },
    []
  );

  // Discovery, Library, Quiz & Challenges
  const toggleBookmark = useCallback((discoveryId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedDiscoveryIds.includes(discoveryId);
      return {
        ...prev,
        bookmarkedDiscoveryIds: exists
          ? prev.bookmarkedDiscoveryIds.filter((id) => id !== discoveryId)
          : [discoveryId, ...prev.bookmarkedDiscoveryIds],
      };
    });
  }, []);

  const addKnowledgeNote = useCallback((note: Omit<KnowledgeNote, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      knowledgeNotes: [
        { ...note, id: `note-${Date.now()}`, createdAt: toLocalDateKey() },
        ...prev.knowledgeNotes,
      ],
    }));
  }, []);

  const deleteKnowledgeNote = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      knowledgeNotes: prev.knowledgeNotes.filter((n) => n.id !== id),
    }));
  }, []);

  const recordQuizAttempt = useCallback((attempt: Omit<QuizAttempt, 'id'>) => {
    setState((prev) => ({
      ...prev,
      quizAttempts: [{ ...attempt, id: `qa-${Date.now()}` }, ...prev.quizAttempts],
    }));
  }, []);

  const toggleChallenge = useCallback((challengeId: string) => {
    setState((prev) => {
      const exists = prev.completedChallengeIds.includes(challengeId);
      return {
        ...prev,
        completedChallengeIds: exists
          ? prev.completedChallengeIds.filter((id) => id !== challengeId)
          : [...prev.completedChallengeIds, challengeId],
      };
    });
  }, []);

  const toggleSkillComplete = useCallback((skillId: string) => {
    setState((prev) => {
      const exists = prev.completedSkillIds.includes(skillId);
      return {
        ...prev,
        completedSkillIds: exists
          ? prev.completedSkillIds.filter((id) => id !== skillId)
          : [...prev.completedSkillIds, skillId],
      };
    });
  }, []);

  const addWeeklyReflection = useCallback(
    (item: { wentWell: string; toImprove: string; learned: string; nextFocus: string }) => {
      setState((prev) => ({
        ...prev,
        weeklyReflections: [
          { ...item, id: `wr-${Date.now()}`, date: toLocalDateKey() },
          ...prev.weeklyReflections,
        ],
      }));
    },
    []
  );

  const updateNotifications = useCallback((updates: Partial<NotificationPreferences>) => {
    setState((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, ...updates },
    }));
  }, []);

  const resetAllData = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState(createInitialSeedState());
    setActiveTab('home');
  }, []);

  if (!state.profile.onboarded) {
    return (
      <OnboardingFlow
        initialProfile={state.profile}
        theme={state.theme}
        onToggleTheme={toggleTheme}
        onComplete={(updates) => updateProfile(updates)}
      />
    );
  }

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={(tab) => handleNavigate(tab)}
      theme={state.theme}
      onToggleTheme={toggleTheme}
      profile={state.profile}
    >
      {activeTab === 'home' && (
        <HomeView
          profile={state.profile}
          tasks={state.tasks}
          habits={state.habits}
          quizAttempts={state.quizAttempts}
          completedChallengeIds={state.completedChallengeIds}
          onToggleTask={toggleTask}
          onAddTask={addTask}
          onToggleHabitToday={(id) => toggleHabitDate(id, toLocalDateKey())}
          onNavigate={handleNavigate}
        />
      )}

      {activeTab === 'companion' && (
        <CompanionView
          profile={state.profile}
          conversations={state.conversations}
          activeConversationId={state.activeConversationId}
          memories={state.memories}
          journalEntries={state.journalEntries}
          seedPrompt={companionSeedPrompt}
          onClearSeedPrompt={() => setCompanionSeedPrompt(null)}
          onSelectConversation={(id) =>
            setState((prev) => ({ ...prev, activeConversationId: id }))
          }
          onCreateConversation={createConversation}
          onRenameConversation={renameConversation}
          onDeleteConversation={deleteConversation}
          onAppendMessage={appendMessage}
          onUpdateMessageMemoryStatus={updateMessageMemoryStatus}
          onAddMemory={addMemory}
          onSaveToLibrary={addKnowledgeNote}
        />
      )}

      {activeTab === 'growth' && (
        <GrowthView
          activeSubTab={growthSubTab}
          onChangeSubTab={setGrowthSubTab}
          goals={state.goals}
          habits={state.habits}
          tasks={state.tasks}
          reminderHistory={state.reminderHistory}
          journalEntries={state.journalEntries}
          completedSkillIds={state.completedSkillIds}
          allowJournalContext={state.profile.allowJournalContext}
          weeklyReflections={state.weeklyReflections}
          onAddGoal={addGoal}
          onDeleteGoal={deleteGoal}
          onToggleMilestone={toggleMilestone}
          onAddMilestone={addMilestone}
          onAddHabit={addHabit}
          onToggleHabitDate={toggleHabitDate}
          onDeleteHabit={deleteHabit}
          onAddTask={addTask}
          onToggleTask={toggleTask}
          onDeleteTask={deleteTask}
          onAddJournalEntry={addJournalEntry}
          onDeleteJournalEntry={deleteJournalEntry}
          onToggleAllowJournalContext={(val) => updateProfile({ allowJournalContext: val })}
          onToggleSkillComplete={toggleSkillComplete}
          onAddWeeklyReflection={addWeeklyReflection}
          onOpenRelationshipMentor={(prompt) => handleNavigate('companion', { prompt })}
        />
      )}

      {activeTab === 'discover' && (
        <DiscoverView
          activeSubTab={discoverSubTab}
          onChangeSubTab={setDiscoverSubTab}
          enabledCategories={state.profile.enabledCategories}
          bookmarkedIds={state.bookmarkedDiscoveryIds}
          knowledgeNotes={state.knowledgeNotes}
          quizAttempts={state.quizAttempts}
          completedChallengeIds={state.completedChallengeIds}
          onToggleBookmark={toggleBookmark}
          onAddNote={addKnowledgeNote}
          onDeleteNote={deleteKnowledgeNote}
          onRecordQuizAttempt={recordQuizAttempt}
          onToggleChallenge={toggleChallenge}
          onAskAura={(prompt) => handleNavigate('companion', { prompt })}
        />
      )}

      {activeTab === 'profile' && (
        <ProfileView
          state={state}
          onUpdateProfile={updateProfile}
          onSetTheme={setTheme}
          onAddMemory={addMemory}
          onUpdateMemory={updateMemory}
          onDeleteMemory={deleteMemory}
          onUpdateNotifications={updateNotifications}
          onResetAllData={resetAllData}
        />
      )}
    </AppShell>
  );
}
