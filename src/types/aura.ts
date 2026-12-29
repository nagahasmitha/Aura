export type NavTab = 'home' | 'companion' | 'growth' | 'discover' | 'profile';

export type GrowthSubTab = 'goals' | 'habits' | 'tasks' | 'journal' | 'relationships' | 'skills';

export type DiscoverSubTab = 'feed' | 'challenge' | 'quiz' | 'library';

export type ThemeMode = 'dark' | 'light';

export type CompanionMode = 'general' | 'study' | 'relationships';

export type DiscoveryCategory =
  | 'science'
  | 'history'
  | 'person'
  | 'psychology'
  | 'tech'
  | 'inspiration';

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskRecurrence = 'none' | 'daily' | 'weekly' | 'custom';

export interface NotificationPreferences {
  enabled: boolean;
  morningBriefing: boolean;
  eveningReflection: boolean;
  taskReminders: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  browserPermission: NotificationPermission | 'unsupported';
}

export interface UserProfile {
  name: string;
  email: string;
  avatarInitials: string;
  avatarAccent: string;
  bio: string;
  interests: string[];
  learningStyle: 'visual' | 'practical' | 'conceptual' | 'story-based';
  preferredLanguage: string;
  timeZone: string;
  enabledCategories: DiscoveryCategory[];
  memoryEnabled: boolean;
  allowJournalContext: boolean;
  onboarded: boolean;
  authMode: 'local-guest' | 'local-account';
  createdAt: string;
}

export interface MemoryItem {
  id: string;
  category: 'goal' | 'project' | 'academic' | 'preference' | 'habit' | 'milestone' | 'personal';
  content: string;
  sensitive: boolean;
  source: 'user' | 'conversation';
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  mode?: CompanionMode;
  isError?: boolean;
  referencedMemories?: string[];
  suggestedMemory?: {
    category: MemoryItem['category'];
    content: string;
    sensitive: boolean;
    status: 'pending' | 'accepted' | 'dismissed';
  };
}

export interface Conversation {
  id: string;
  title: string;
  mode: CompanionMode;
  messages: ChatMessage[];
  updatedAt: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  horizon: 'short-term' | 'long-term';
  category: string;
  deadline: string;
  milestones: Milestone[];
  reviewNote: string;
  createdAt: string;
}

export interface Habit {
  id: string;
  title: string;
  cadence: 'daily' | 'weekly';
  targetTime: string;
  category: string;
  completedDates: string[]; // YYYY-MM-DD
  createdAt: string;
}

export interface TaskItem {
  id: string;
  title: string;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:MM
  recurrence: TaskRecurrence;
  priority: TaskPriority;
  completed: boolean;
  reminderEnabled: boolean;
  notifiedAt?: string;
  notes?: string;
  createdAt: string;
}

export interface ReminderHistoryEntry {
  id: string;
  taskId: string;
  taskTitle: string;
  scheduledFor: string;
  status: 'delivered-local' | 'acknowledged' | 'snoozed' | 'missed';
  recordedAt: string;
}

export type MoodOption = 'calm' | 'energized' | 'thoughtful' | 'tired' | 'stressed' | 'grateful';

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  mood: MoodOption;
  gratitude: string[];
  content: string;
  reflectionPrompt: string;
  createdAt: string;
  updatedAt: string;
}

export interface DiscoverySource {
  label: string;
  url: string;
}

export interface DailyDiscovery {
  id: string;
  category: DiscoveryCategory;
  categoryLabel: string;
  title: string;
  subtitle: string;
  body: string[];
  takeaway: string;
  publishedDate: string;
  evidenceLevel?: 'Established Evidence' | 'Active Research' | 'Theory & Nuance' | 'Common Misconception Check';
  imageUrl?: string;
  sources: DiscoverySource[];
  relatedTopics: string[];
  readMinutes: number;
  dateKey?: string; // MM-DD for This Day in History
}

export interface MiniChallenge {
  id: string;
  title: string;
  category: string;
  duration: string;
  instruction: string;
  reflection: string;
  completedDates: string[];
}

export interface QuizQuestion {
  id: string;
  subject: string;
  difficulty: 'Foundational' | 'Intermediate' | 'Deep Dive';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface QuizAttempt {
  id: string;
  date: string;
  score: number;
  total: number;
  subjectSummary: string;
}

export interface KnowledgeNote {
  id: string;
  title: string;
  content: string;
  category: 'Discovery' | 'Conversation' | 'Note' | 'Insight';
  tags: string[];
  sourceUrl?: string;
  discoveryId?: string;
  createdAt: string;
}

export interface SkillGuide {
  id: string;
  title: string;
  summary: string;
  practiceStep: string;
  keyPrinciple: string;
  completedSteps: boolean;
}

export interface RelationshipGuide {
  id: string;
  topic: string;
  summary: string;
  healthyApproach: string[];
  avoidPattern: string;
  examplePhrase: string;
}

export interface AuraAppState {
  profile: UserProfile;
  theme: ThemeMode;
  memories: MemoryItem[];
  conversations: Conversation[];
  activeConversationId: string;
  goals: Goal[];
  habits: Habit[];
  tasks: TaskItem[];
  reminderHistory: ReminderHistoryEntry[];
  journalEntries: JournalEntry[];
  bookmarkedDiscoveryIds: string[];
  knowledgeNotes: KnowledgeNote[];
  quizAttempts: QuizAttempt[];
  completedChallengeIds: string[];
  completedSkillIds: string[];
  weeklyReflections: {
    id: string;
    date: string;
    wentWell: string;
    toImprove: string;
    learned: string;
    nextFocus: string;
  }[];
  notifications: NotificationPreferences;
}
