import React, { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  ExternalLink,
  MessageCircle,
  Plus,
  Search,
  Share2,
  Trash2,
} from 'lucide-react';
import { DAILY_DISCOVERIES, DAILY_QUIZ, MINI_CHALLENGES } from '../data/seedData';
import type {
  DailyDiscovery,
  DiscoverSubTab,
  DiscoveryCategory,
  KnowledgeNote,
  QuizAttempt,
} from '../types/aura';
import { calculateQuizScore, toLocalDateKey } from '../utils/auraLogic';
import { SafeImage } from './SafeImage';

interface DiscoverViewProps {
  activeSubTab: DiscoverSubTab;
  onChangeSubTab: (tab: DiscoverSubTab) => void;
  enabledCategories: DiscoveryCategory[];
  bookmarkedIds: string[];
  knowledgeNotes: KnowledgeNote[];
  quizAttempts: QuizAttempt[];
  completedChallengeIds: string[];
  onToggleBookmark: (discoveryId: string) => void;
  onAddNote: (note: Omit<KnowledgeNote, 'id' | 'createdAt'>) => void;
  onDeleteNote: (id: string) => void;
  onRecordQuizAttempt: (attempt: Omit<QuizAttempt, 'id'>) => void;
  onToggleChallenge: (challengeId: string) => void;
  onAskAura: (prompt: string) => void;
}

const SUB_TABS: Array<{ id: DiscoverSubTab; label: string }> = [
  { id: 'feed', label: 'Daily Feed' },
  { id: 'challenge', label: 'Challenges' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'library', label: 'Library' },
];

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  activeSubTab,
  onChangeSubTab,
  enabledCategories,
  bookmarkedIds,
  knowledgeNotes,
  quizAttempts,
  completedChallengeIds,
  onToggleBookmark,
  onAddNote,
  onDeleteNote,
  onRecordQuizAttempt,
  onToggleChallenge,
  onAskAura,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | DiscoveryCategory>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  // Quiz state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Library state
  const [librarySearch, setLibrarySearch] = useState('');
  const [libraryCategory, setLibraryCategory] = useState<'All' | KnowledgeNote['category']>('All');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteTags, setNoteTags] = useState('');

  const visibleDiscoveries = DAILY_DISCOVERIES.filter(
    (d) => enabledCategories.includes(d.category) && (categoryFilter === 'all' || d.category === categoryFilter)
  );

  const bookmarkedDiscoveries = DAILY_DISCOVERIES.filter((d) => bookmarkedIds.includes(d.id));

  const filteredNotes = knowledgeNotes.filter((n) => {
    const matchesCat = libraryCategory === 'All' || n.category === libraryCategory;
    const q = librarySearch.toLowerCase();
    const matchesQ =
      !q ||
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q) ||
      n.tags.some((t) => t.toLowerCase().includes(q));
    return matchesCat && matchesQ;
  });

  const handleShare = async (item: DailyDiscovery) => {
    const text = `${item.title} — ${item.subtitle}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, text, url: item.sources[0]?.url });
      } else {
        await navigator.clipboard.writeText(`${text} (${item.sources[0]?.url || ''})`);
      }
      setShareFeedback(item.id);
      setTimeout(() => setShareFeedback(null), 1800);
    } catch {
      // User dismissed share sheet
    }
  };

  const handleQuizSubmit = () => {
    if (Object.keys(answers).length < DAILY_QUIZ.length) return;
    const result = calculateQuizScore(DAILY_QUIZ, answers);
    onRecordQuizAttempt({
      date: toLocalDateKey(),
      score: result.score,
      total: result.total,
      subjectSummary: 'Daily 5-question discovery quiz',
    });
    setQuizSubmitted(true);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) return;
    onAddNote({
      title: noteTitle.trim(),
      content: noteBody.trim(),
      category: 'Note',
      tags: noteTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setNoteTitle('');
    setNoteBody('');
    setNoteTags('');
  };

  const quizScore = calculateQuizScore(DAILY_QUIZ, answers);

  return (
    <div className="space-y-6 aura-enter">
      <div>
        <h1 className="text-2xl sm:text-3xl font-medium tracking-tight">Discover</h1>
        <p className="mt-1 text-sm text-[#575B75] dark:text-[#B8B3CF]">
          Daily science, history, psychology, technology, and stories — every factual piece links to credible sources.
        </p>
      </div>

      {/* Sub-navigation */}
      <div className="flex items-center gap-1 p-1 rounded-2xl bg-[#EFECE3] dark:bg-[#13162B] w-full sm:w-fit overflow-x-auto">
        {SUB_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChangeSubTab(tab.id)}
            className={`flex-1 sm:flex-initial min-h-[40px] px-3 sm:px-4 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeSubTab === tab.id
                ? 'bg-white dark:bg-[#232746] text-[#13162B] dark:text-[#F5F2EA] shadow-xs'
                : 'text-[#575B75] dark:text-[#B8B3CF] hover:text-[#13162B] dark:hover:text-[#F5F2EA]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* DAILY FEED */}
      {activeSubTab === 'feed' && (
        <div className="space-y-5">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: 'all', label: 'All categories' },
              { id: 'science', label: 'Science' },
              { id: 'history', label: 'History' },
              { id: 'person', label: 'Person' },
              { id: 'psychology', label: 'Psychology' },
              { id: 'tech', label: 'Tech & AI' },
              { id: 'inspiration', label: 'Inspiration' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id as 'all' | DiscoveryCategory)}
                className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  categoryFilter === cat.id
                    ? 'bg-[#5B4BE0] dark:bg-[#8B7CF6] border-transparent text-white'
                    : 'border-[#E5E1D8] dark:border-[#B6AFE0]/14 text-[#575B75] dark:text-[#B8B3CF]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {visibleDiscoveries.map((item) => {
              const isBookmarked = bookmarkedIds.includes(item.id);
              const isExpanded = expandedId === item.id;
              return (
                <article
                  key={item.id}
                  className="aura-surface rounded-3xl overflow-hidden flex flex-col"
                >
                  {item.imageUrl && (
                    <div className="h-48 w-full overflow-hidden">
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                        fallbackTitle={item.categoryLabel}
                      />
                    </div>
                  )}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col gap-3">
                    <p className="text-xs text-[#5B4BE0] dark:text-[#C4B8FF] font-medium">
                      {item.categoryLabel}
                      <span aria-hidden="true"> · </span>
                      {item.publishedDate}
                      <span aria-hidden="true"> · </span>
                      {item.readMinutes} min read
                    </p>
                    <h2 className="text-xl font-medium leading-snug">{item.title}</h2>
                    <p className="text-sm text-[#575B75] dark:text-[#B8B3CF] leading-relaxed">
                      {item.subtitle}
                    </p>

                    {item.evidenceLevel && (
                      <p className="text-xs text-[#9C7A32] dark:text-[#E8C98F] font-medium">
                        Evidence note: {item.evidenceLevel}
                      </p>
                    )}

                    {isExpanded ? (
                      <div className="space-y-3 pt-1 text-sm text-[#2F334D] dark:text-[#DFDBE9] leading-relaxed">
                        {item.body.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                        <div className="rounded-2xl bg-[#F4F1EA] dark:bg-[#191D36] p-4 text-xs leading-relaxed">
                          <span className="font-medium text-[#13162B] dark:text-[#F5F2EA]">Practical takeaway: </span>
                          <span className="text-[#4A4E69] dark:text-[#C7C2DC]">{item.takeaway}</span>
                        </div>
                        <div className="space-y-1 pt-1">
                          <p className="text-xs font-medium text-[#575B75] dark:text-[#B8B3CF]">Credible sources</p>
                          {item.sources.map((src) => (
                            <a
                              key={src.url}
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1.5 text-xs text-[#5B4BE0] dark:text-[#C4B8FF] hover:underline"
                            >
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              <span>{src.label}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    <div className="mt-auto pt-3 border-t border-[#ECE8DF] dark:border-[#B6AFE0]/10 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        className="text-xs font-medium text-[#13162B] dark:text-[#F5F2EA] hover:text-[#5B4BE0] dark:hover:text-[#C4B8FF] cursor-pointer"
                      >
                        {isExpanded ? 'Collapse article' : 'Read full article'}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(item.id)}
                          aria-label={isBookmarked ? `Remove bookmark for ${item.title}` : `Bookmark ${item.title}`}
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-[#5B4BE0] dark:text-[#C4B8FF] cursor-pointer"
                        >
                          {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShare(item)}
                          aria-label={`Share ${item.title}`}
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-[#575B75] dark:text-[#B8B3CF] cursor-pointer"
                        >
                          {shareFeedback === item.id ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onAskAura(`Teach me more about "${item.title}" in simple terms and give one everyday example.`)
                          }
                          className="min-h-[36px] px-3 rounded-lg border border-[#DDD7CB] dark:border-[#B6AFE0]/18 text-xs font-medium inline-flex items-center gap-1.5 hover:border-[#8B7CF6] cursor-pointer"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Ask AURA</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* MINI CHALLENGES */}
      {activeSubTab === 'challenge' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {MINI_CHALLENGES.map((ch) => {
            const done = completedChallengeIds.includes(ch.id);
            return (
              <article key={ch.id} className="aura-surface rounded-3xl p-5 sm:p-6 flex flex-col gap-3">
                <p className="text-xs text-[#9C7A32] dark:text-[#E8C98F] font-medium">
                  {ch.category} <span aria-hidden="true">·</span> {ch.duration}
                </p>
                <h2 className="text-xl font-medium">{ch.title}</h2>
                <p className="text-sm text-[#4A4E69] dark:text-[#D5D0E6] leading-relaxed">{ch.instruction}</p>
                <p className="text-xs text-[#575B75] dark:text-[#B8B3CF] bg-[#F4F1EA] dark:bg-[#191D36] rounded-xl p-3">
                  {ch.reflection}
                </p>
                <button
                  type="button"
                  onClick={() => onToggleChallenge(ch.id)}
                  className={`mt-auto min-h-[42px] rounded-xl text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer ${
                    done
                      ? 'bg-[#5B4BE0]/12 dark:bg-[#8B7CF6]/20 text-[#4B3CC4] dark:text-[#E5DFFF]'
                      : 'bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white'
                  }`}
                >
                  {done && <Check className="w-4 h-4" />}
                  <span>{done ? 'Challenge completed' : 'Mark complete'}</span>
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* DAILY QUIZ */}
      {activeSubTab === 'quiz' && (
        <div className="space-y-6">
          <div className="aura-surface rounded-3xl p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-medium">Daily Knowledge Quiz</h2>
                <p className="text-xs text-[#575B75] dark:text-[#B8B3CF] mt-1">
                  5 questions across today’s discoveries · Instant explanations with cited sources
                </p>
              </div>
              {quizSubmitted && (
                <div className="text-right tabular-nums">
                  <p className="text-2xl font-semibold text-[#5B4BE0] dark:text-[#C4B8FF]">
                    {quizScore.score}/{quizScore.total}
                  </p>
                  <p className="text-xs text-[#575B75] dark:text-[#B8B3CF]">{quizScore.percentage}% accuracy</p>
                </div>
              )}
            </div>

            <div className="space-y-6 divide-y divide-[#ECE8DF] dark:divide-[#B6AFE0]/10">
              {DAILY_QUIZ.map((q, qIdx) => {
                const picked = answers[q.id];
                return (
                  <div key={q.id} className={qIdx > 0 ? 'pt-6 space-y-3' : 'space-y-3'}>
                    <p className="text-xs text-[#575B75] dark:text-[#B8B3CF]">
                      Question {qIdx + 1} <span aria-hidden="true">·</span> {q.subject}{' '}
                      <span aria-hidden="true">·</span> {q.difficulty}
                    </p>
                    <h3 className="text-base font-medium leading-snug">{q.question}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, idx) => {
                        const selected = picked === idx;
                        const isCorrect = idx === q.correctIndex;
                        let style =
                          'border-[#DDD7CB] dark:border-[#B6AFE0]/18 hover:border-[#8B7CF6] text-[#13162B] dark:text-[#F5F2EA]';
                        if (quizSubmitted) {
                          if (isCorrect) {
                            style = 'border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
                          } else if (selected && !isCorrect) {
                            style = 'border-rose-500/60 bg-rose-500/10 text-rose-700 dark:text-rose-300';
                          }
                        } else if (selected) {
                          style = 'border-[#5B4BE0] dark:border-[#8B7CF6] bg-[#5B4BE0]/10 dark:bg-[#8B7CF6]/20';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                            className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-left text-xs sm:text-sm transition-colors cursor-pointer disabled:cursor-default ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <div className="rounded-xl bg-[#F4F1EA] dark:bg-[#191D36] p-3.5 text-xs text-[#4A4E69] dark:text-[#C7C2DC] space-y-1">
                        <p>{q.explanation}</p>
                        <a
                          href={q.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#5B4BE0] dark:text-[#C4B8FF] hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>{q.sourceLabel}</span>
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              {!quizSubmitted ? (
                <button
                  type="button"
                  disabled={Object.keys(answers).length < DAILY_QUIZ.length}
                  onClick={handleQuizSubmit}
                  className="min-h-[44px] px-6 rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-sm font-medium disabled:opacity-50 cursor-pointer"
                >
                  Check answers ({Object.keys(answers).length}/{DAILY_QUIZ.length})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setQuizSubmitted(false);
                  }}
                  className="min-h-[44px] px-5 rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/20 text-sm font-medium cursor-pointer"
                >
                  Retake quiz
                </button>
              )}
            </div>
          </div>

          {quizAttempts.length > 0 && (
            <div className="aura-surface rounded-3xl p-5 sm:p-6">
              <h3 className="text-sm font-medium mb-3">Recent Quiz Progress</h3>
              <div className="space-y-2">
                {quizAttempts.slice(0, 6).map((a) => (
                  <div key={a.id} className="flex items-center justify-between gap-4 text-xs">
                    <span className="tabular-nums text-[#575B75] dark:text-[#B8B3CF]">{a.date}</span>
                    <div className="flex-1 h-2 rounded-full bg-[#EFECE3] dark:bg-[#232746] overflow-hidden max-w-xs">
                      <div
                        className="h-full rounded-full bg-[#8B7CF6]"
                        style={{ width: `${(a.score / a.total) * 100}%` }}
                      />
                    </div>
                    <span className="font-mono tabular-nums font-medium">
                      {a.score}/{a.total}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* KNOWLEDGE LIBRARY */}
      {activeSubTab === 'library' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7E829B]" />
              <input
                type="text"
                value={librarySearch}
                onChange={(e) => setLibrarySearch(e.target.value)}
                placeholder="Search saved notes, insights, or tags..."
                aria-label="Search knowledge library"
                className="w-full min-h-[42px] rounded-xl aura-surface pl-10 pr-4 text-sm"
              />
            </div>
            <select
              value={libraryCategory}
              onChange={(e) => setLibraryCategory(e.target.value as 'All' | KnowledgeNote['category'])}
              aria-label="Filter library category"
              className="min-h-[42px] rounded-xl aura-surface px-3.5 text-xs"
            >
              <option value="All">All types</option>
              <option value="Note">Notes</option>
              <option value="Insight">Insights</option>
              <option value="Conversation">Conversations</option>
              <option value="Discovery">Discoveries</option>
            </select>
            <button
              type="button"
              onClick={() =>
                onAskAura(
                  `Help me synthesize the key ideas from my saved library notes: ${knowledgeNotes
                    .slice(0, 4)
                    .map((n) => n.title)
                    .join(', ')}`
                )
              }
              className="min-h-[42px] px-4 rounded-xl bg-[#5B4BE0] dark:bg-[#8B7CF6] text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ask AURA about library
            </button>
          </div>

          {/* Add learning note */}
          <form onSubmit={handleAddNote} className="aura-surface rounded-3xl p-5 space-y-3">
            <h2 className="text-sm font-medium">Save a personal learning note</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note title"
                aria-label="Note title"
                className="min-h-[40px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3 text-sm"
              />
              <input
                type="text"
                value={noteTags}
                onChange={(e) => setNoteTags(e.target.value)}
                placeholder="Tags (comma-separated, e.g. sql, exam)"
                aria-label="Note tags"
                className="min-h-[40px] rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3 text-sm"
              />
            </div>
            <textarea
              rows={2}
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              placeholder="Capture a concise explanation or takeaway..."
              aria-label="Note content"
              className="w-full rounded-xl border border-[#DDD7CB] dark:border-[#B6AFE0]/18 bg-transparent px-3 py-2 text-sm resize-none"
            />
            <button
              type="submit"
              className="min-h-[40px] px-4 rounded-xl bg-[#13162B] dark:bg-[#F5F2EA] text-[#F5F2EA] dark:text-[#0B0D1C] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Save note</span>
            </button>
          </form>

          {/* Bookmarked Discoveries */}
          {bookmarkedDiscoveries.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-base font-medium">Bookmarked Discoveries</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bookmarkedDiscoveries.map((d) => (
                  <article key={d.id} className="aura-surface rounded-2xl p-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-[#5B4BE0] dark:text-[#C4B8FF]">{d.categoryLabel}</p>
                      <h3 className="text-sm font-medium mt-0.5">{d.title}</h3>
                      <p className="text-xs text-[#575B75] dark:text-[#B8B3CF] mt-1 line-clamp-2">{d.takeaway}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(d.id)}
                      aria-label={`Remove bookmark ${d.title}`}
                      className="text-[#5B4BE0] dark:text-[#C4B8FF] shrink-0 p-1 cursor-pointer"
                    >
                      <BookmarkCheck className="w-4 h-4" />
                    </button>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Notes list */}
          <div className="space-y-3">
            <h2 className="text-base font-medium">Saved Notes & Excerpts</h2>
            {filteredNotes.length === 0 ? (
              <div className="aura-surface rounded-2xl p-6 text-center text-sm text-[#575B75] dark:text-[#B8B3CF]">
                No saved notes match your filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredNotes.map((n) => (
                  <article key={n.id} className="aura-surface rounded-2xl p-5 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs text-[#5B4BE0] dark:text-[#C4B8FF]">
                        {n.category}
                        {n.tags.length > 0 && ` · ${n.tags.join(', ')}`}
                      </p>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(n.id)}
                        aria-label={`Delete note ${n.title}`}
                        className="text-[#6A6E88] hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h3 className="text-base font-medium">{n.title}</h3>
                    <p className="text-xs text-[#575B75] dark:text-[#B8B3CF] leading-relaxed whitespace-pre-wrap">
                      {n.content}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
