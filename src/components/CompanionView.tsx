import React, { useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Edit3,
  History,
  Mic,
  MicOff,
  Plus,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ChatMessage,
  CompanionMode,
  Conversation,
  JournalEntry,
  KnowledgeNote,
  MemoryItem,
  UserProfile,
} from '../types/aura';
import { retrieveRelevantMemories } from '../utils/auraLogic';

interface CompanionViewProps {
  profile: UserProfile;
  conversations: Conversation[];
  activeConversationId: string;
  memories: MemoryItem[];
  journalEntries: JournalEntry[];
  seedPrompt?: string | null;
  onClearSeedPrompt: () => void;
  onSelectConversation: (id: string) => void;
  onCreateConversation: (mode?: CompanionMode) => string;
  onRenameConversation: (id: string, title: string) => void;
  onDeleteConversation: (id: string) => void;
  onAppendMessage: (conversationId: string, msg: ChatMessage) => void;
  onUpdateMessageMemoryStatus: (conversationId: string, messageId: string, status: 'accepted' | 'dismissed') => void;
  onAddMemory: (item: Omit<MemoryItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onSaveToLibrary: (note: Omit<KnowledgeNote, 'id' | 'createdAt'>) => void;
}

const MODE_OPTIONS: Array<{ id: CompanionMode; label: string; description: string }> = [
  { id: 'general', label: 'Personal Mentor', description: 'Balanced reflection, goals, planning, and honest perspective.' },
  { id: 'study', label: 'Study & Concepts', description: 'Beginner-friendly explanations, analogies, and quick recall checks.' },
  { id: 'relationships', label: 'Communication', description: 'Active listening, calm disagreements, and healthy boundaries.' },
];

const SUGGESTIONS_BY_MODE: Record<CompanionMode, string[]> = {
  general: [
    'Help me turn three competing goals into one calm weekly plan.',
    'I keep putting off hard tasks until evening — what should I change?',
    'Challenge my plan honestly: what blind spot might I be missing?',
  ],
  study: [
    'Explain database normalization (1NF to 3NF) with a simple example.',
    'Quiz me on the difference between B-Tree and Hash indexes.',
    'Break down Rayleigh scattering in beginner-friendly language.',
  ],
  relationships: [
    'Help me word a kind boundary when a teammate messages late at night.',
    'How can I address a misunderstanding without sounding defensive?',
    'Give me two grounded ways to listen better when a friend is stressed.',
  ],
};

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const CompanionView: React.FC<CompanionViewProps> = ({
  profile,
  conversations,
  activeConversationId,
  memories,
  journalEntries,
  seedPrompt,
  onClearSeedPrompt,
  onSelectConversation,
  onCreateConversation,
  onRenameConversation,
  onDeleteConversation,
  onAppendMessage,
  onUpdateMessageMemoryStatus,
  onAddMemory,
  onSaveToLibrary,
}) => {
  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) || conversations[0];

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showHistoryMobile, setShowHistoryMobile] = useState(false);
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
  const [editingTitleVal, setEditingTitleVal] = useState('');
  const [aiStatus, setAiStatus] = useState<{ checked: boolean; configured: boolean }>({
    checked: false,
    configured: false,
  });
  const [mode, setMode] = useState<CompanionMode>(activeConversation?.mode || 'general');
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/status')
      .then((r) => r.json())
      .then((data) => {
        if (active) {
          setAiStatus({ checked: true, configured: Boolean(data.aiConfigured) });
        }
      })
      .catch(() => {
        if (active) setAiStatus({ checked: true, configured: false });
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (seedPrompt) {
      setInput(seedPrompt);
      onClearSeedPrompt();
    }
  }, [seedPrompt, onClearSeedPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeConversation?.messages.length, sending]);

  const filteredConversations = conversations.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.messages.some((m) => m.content.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || sending) return;

    const convId = activeConversation?.id || onCreateConversation(mode);
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      role: 'user',
      content: text,
      mode,
      createdAt: new Date().toISOString(),
    };
    onAppendMessage(convId, userMsg);
    setInput('');
    setSending(true);

    // Retrieve relevant approved memories for RAG context
    const relevantMemories = profile.memoryEnabled
      ? retrieveRelevantMemories(memories, text, 5)
      : [];

    const journalSnippets = profile.allowJournalContext
      ? journalEntries.slice(0, 3).map((j) => ({
          date: j.date,
          summary: `${j.title} (mood: ${j.mood}): ${j.content.slice(0, 180)}`,
        }))
      : [];

    try {
      const priorHistory = (activeConversation?.messages || []).slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const resp = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: priorHistory,
          mode,
          memories: relevantMemories.map((m) => ({ category: m.category, content: m.content })),
          journalSnippets,
          userName: profile.name,
          memoryEnabled: profile.memoryEnabled,
        }),
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        const errorText =
          resp.status === 503
            ? 'Live AI replies are not configured yet on this server. Once a Gemini API key is configured in the environment, AURA will respond with real, memory-aware guidance here — until then, your conversations, memories, and drafts are still saved locally.'
            : data.message || 'Could not reach the AI service right now. Please try again.';
        onAppendMessage(convId, {
          id: `msg-${Date.now()}-e`,
          role: 'assistant',
          content: errorText,
          createdAt: new Date().toISOString(),
          isError: true,
        });
      } else {
        onAppendMessage(convId, {
          id: `msg-${Date.now()}-a`,
          role: 'assistant',
          content: data.reply,
          mode,
          createdAt: new Date().toISOString(),
          referencedMemories: relevantMemories.map((m) => m.content),
          suggestedMemory: data.suggestedMemory
            ? {
                category: data.suggestedMemory.category || 'preference',
                content: data.suggestedMemory.content,
                sensitive: Boolean(data.suggestedMemory.sensitive),
                status: 'pending',
              }
            : undefined,
        });
      }
    } catch {
      onAppendMessage(convId, {
        id: `msg-${Date.now()}-err`,
        role: 'assistant',
        content: 'Network error while reaching the server. Check your connection and try again.',
        createdAt: new Date().toISOString(),
        isError: true,
      });
    } finally {
      setSending(false);
    }
  };

  const toggleVoiceInput = () => {
    setVoiceError('');
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceError('Voice dictation is not supported in this browser. Try Chrome, Edge, or Safari.');
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      rec.onerror = () => {
        setVoiceError('Microphone access was unavailable or cancelled.');
        setIsListening(false);
      };
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
      setIsListening(true);
      rec.start();
    } catch {
      setVoiceError('Could not start voice dictation.');
      setIsListening(false);
    }
  };

  const handleRenameSubmit = (id: string) => {
    if (editingTitleVal.trim()) {
      onRenameConversation(id, editingTitleVal.trim());
    }
    setEditingTitleId(null);
  };

  const handleSaveMessage = (msg: ChatMessage) => {
    onSaveToLibrary({
      title: msg.content.slice(0, 54).replace(/\n/g, ' ') + (msg.content.length > 54 ? '...' : ''),
      content: msg.content,
      category: 'Conversation',
      tags: [mode, 'companion'],
    });
    setSavedNoticeId(msg.id);
    setTimeout(() => setSavedNoticeId(null), 2000);
  };

  const historyListContent = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-sm font-medium text-[#13162B] dark:text-[#F5F2EA]">Conversations</h2>
        <button
          type="button"
          onClick={() => {
            onCreateConversation(mode);
            setShowHistoryMobile(false);
          }}
          className="min-h-[34px] px-2.5 rounded-lg bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New</span>
        </button>
      </div>

      <div className="relative mb-3">
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#7E829B]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search history..."
          aria-label="Search conversations"
          className="w-full min-h-[38px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-[#FAF8F4] dark:bg-[#0B0D1C] pl-8 pr-3 text-xs"
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-1">
        {filteredConversations.map((conv) => {
          const isSelected = conv.id === activeConversation?.id;
          return (
            <div
              key={conv.id}
              className={`group rounded-xl px-3 py-2.5 transition-colors ${
                isSelected
                  ? 'bg-[#5B4BE0]/10 dark:bg-[#8B7CF6]/18 text-[#13162B] dark:text-[#F5F2EA]'
                  : 'hover:bg-black/5 dark:hover:bg-white/5 text-[#575B75] dark:text-[#B8B3CF]'
              }`}
            >
              {editingTitleId === conv.id ? (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={editingTitleVal}
                    onChange={(e) => setEditingTitleVal(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleRenameSubmit(conv.id)}
                    aria-label="Edit conversation title"
                    className="flex-1 min-w-0 bg-white dark:bg-[#0B0D1C] rounded px-2 py-1 text-xs border border-[#8B7CF6]"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => handleRenameSubmit(conv.id)}
                    aria-label="Save title"
                    className="p-1 text-[#5B4BE0] dark:text-[#C4B8FF] cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectConversation(conv.id);
                      setMode(conv.mode);
                      setShowHistoryMobile(false);
                    }}
                    className="flex-1 min-w-0 text-left text-xs font-medium truncate cursor-pointer"
                  >
                    {conv.title}
                  </button>
                  <div className="flex items-center gap-1 opacity-75 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTitleId(conv.id);
                        setEditingTitleVal(conv.title);
                      }}
                      aria-label={`Rename conversation ${conv.title}`}
                      className="p-1 hover:text-[#13162B] dark:hover:text-white cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    {conversations.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteConversation(conv.id)}
                        aria-label={`Delete conversation ${conv.title}`}
                        className="p-1 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {filteredConversations.length === 0 && (
          <p className="text-xs text-[#7E829B] py-4 text-center">No matching conversations.</p>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-5 aura-enter">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight">AI Companion</h1>
          <p className="mt-1 text-sm text-[#575B75] dark:text-[#B8B3CF]">
            Thoughtful conversation backed by your approved memories — not a therapist, doctor, or licensed counselor.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowHistoryMobile(true)}
          className="lg:hidden min-h-[40px] px-4 rounded-xl aura-surface text-xs font-medium inline-flex items-center gap-2 self-start cursor-pointer"
        >
          <History className="w-4 h-4" />
          <span>History ({conversations.length})</span>
        </button>
      </div>

      {/* Mode Selector */}
      <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[#EFECE3] dark:bg-[#13162B] w-full sm:w-fit overflow-x-auto">
        {MODE_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setMode(opt.id)}
            className={`min-h-[38px] px-4 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              mode === opt.id
                ? 'bg-white dark:bg-[#232746] text-[#13162B] dark:text-[#F5F2EA] shadow-xs'
                : 'text-[#575B75] dark:text-[#B8B3CF] hover:text-[#13162B] dark:hover:text-[#F5F2EA]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Honest AI Configuration Note */}
      {aiStatus.checked && !aiStatus.configured && (
        <div className="rounded-2xl border border-[#E8C98F]/40 bg-[#FAF3E0] dark:bg-[#241E15]/80 px-4 py-3 text-xs text-[#6B501C] dark:text-[#F2D9A6] leading-relaxed">
          Live AI replies require a configured Gemini API key on the server. Everything you write is still saved locally, and you can review approved memories and test voice input right away.
        </div>
      )}

      {/* Workspace Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Desktop History Column */}
        <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 aura-surface rounded-3xl p-4 h-[600px]">
          {historyListContent}
        </aside>

        {/* Conversation Thread */}
        <section className="lg:col-span-8 xl:col-span-9 aura-surface rounded-3xl flex flex-col h-[560px] lg:h-[600px] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#ECE8DF] dark:border-[#B6AFE0]/10 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{activeConversation?.title || 'New conversation'}</p>
              <p className="text-[11px] text-[#575B75] dark:text-[#B8B3CF]">
                {profile.memoryEnabled
                  ? `Memory active (${memories.length} saved)`
                  : 'Memory paused'}
                <span aria-hidden="true"> · </span>
                {profile.allowJournalContext ? 'Journal context included' : 'Journal kept separate'}
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
            {activeConversation?.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white'
                      : msg.isError
                      ? 'bg-[#FAF3E0] dark:bg-[#241E15] text-[#6B501C] dark:text-[#F2D9A6] border border-[#E8C98F]/40'
                      : 'bg-[#F4F1EA] dark:bg-[#1A1E38] text-[#13162B] dark:text-[#F5F2EA]'
                  }`}
                >
                  {msg.content}
                </div>

                {/* Assistant actions: Save to Library & Memory Approval */}
                {msg.role === 'assistant' && !msg.isError && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-[#6A6E88] dark:text-[#9893B3]">
                    <button
                      type="button"
                      onClick={() => handleSaveMessage(msg)}
                      className="inline-flex items-center gap-1 hover:text-[#5B4BE0] dark:hover:text-[#C4B8FF] cursor-pointer"
                    >
                      {savedNoticeId === msg.id ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Saved to Library</span>
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="w-3 h-3" />
                          <span>Save to Library</span>
                        </>
                      )}
                    </button>
                    {msg.referencedMemories && msg.referencedMemories.length > 0 && (
                      <span>Used {msg.referencedMemories.length} saved memor{msg.referencedMemories.length === 1 ? 'y' : 'ies'}</span>
                    )}
                  </div>
                )}

                {msg.suggestedMemory && msg.suggestedMemory.status === 'pending' && (
                  <div className="mt-2.5 max-w-[88%] sm:max-w-[78%] rounded-2xl border border-[#8B7CF6]/35 bg-[#8B7CF6]/8 p-3.5 text-xs space-y-2">
                    <p className="font-medium text-[#4B3CC4] dark:text-[#C4B8FF]">
                      {msg.suggestedMemory.sensitive
                        ? 'Permission requested before saving a personal detail'
                        : 'Save this to your long-term memory?'}
                    </p>
                    <p className="text-[#13162B] dark:text-[#F5F2EA]">{msg.suggestedMemory.content}</p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onAddMemory({
                            category: msg.suggestedMemory!.category,
                            content: msg.suggestedMemory!.content,
                            sensitive: msg.suggestedMemory!.sensitive,
                            source: 'conversation',
                          });
                          onUpdateMessageMemoryStatus(activeConversation.id, msg.id, 'accepted');
                        }}
                        className="min-h-[32px] px-3 rounded-lg bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white font-medium cursor-pointer"
                      >
                        Approve & remember
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateMessageMemoryStatus(activeConversation.id, msg.id, 'dismissed')
                        }
                        className="min-h-[32px] px-3 rounded-lg text-[#575B75] dark:text-[#B8B3CF] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                      >
                        No thanks
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-start">
                <div className="rounded-2xl bg-[#F4F1EA] dark:bg-[#1A1E38] px-4 py-3 text-sm text-[#575B75] dark:text-[#B8B3CF]">
                  Thinking through your note...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestions */}
          <div className="px-4 sm:px-6 pb-2 flex gap-2 overflow-x-auto">
            {SUGGESTIONS_BY_MODE[mode].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleSend(s)}
                className="min-h-[34px] px-3 rounded-xl border border-[#E5E1D8] dark:border-[#B6AFE0]/14 text-xs text-[#575B75] dark:text-[#B8B3CF] hover:border-[#8B7CF6] hover:text-[#13162B] dark:hover:text-[#F5F2EA] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <div className="p-3 sm:p-4 border-t border-[#ECE8DF] dark:border-[#B6AFE0]/10">
            {voiceError && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mb-2" role="alert">
                {voiceError}
              </p>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <button
                type="button"
                onClick={toggleVoiceInput}
                aria-label={isListening ? 'Stop voice dictation' : 'Start voice dictation'}
                className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center border transition-colors shrink-0 cursor-pointer ${
                  isListening
                    ? 'bg-rose-500/15 border-rose-500/50 text-rose-500'
                    : 'border-[#DDD7CB] dark:border-[#B6AFE0]/18 text-[#575B75] dark:text-[#B8B3CF] hover:border-[#8B7CF6]'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Share a thought, goal, or question..."
                aria-label="Message AURA"
                className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-[#FAF8F4] dark:bg-[#0B0D1C] px-4 text-sm"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white flex items-center justify-center hover:opacity-95 disabled:opacity-50 shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* Mobile History Drawer */}
      {showHistoryMobile && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Conversation history"
        >
          <div className="w-[85%] max-w-xs h-full aura-surface p-5 flex flex-col">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setShowHistoryMobile(false)}
                aria-label="Close history"
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">{historyListContent}</div>
          </div>
        </div>
      )}
    </div>
  );
};
