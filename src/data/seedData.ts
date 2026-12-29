import type {
  AuraAppState,
  DailyDiscovery,
  MiniChallenge,
  QuizQuestion,
  RelationshipGuide,
  SkillGuide,
} from '../types/aura';
import { toLocalDateKey } from '../utils/auraLogic';

export const HERO_BANNER_IMAGE = '/src/assets/images/aura_home_banner_1798564000589.jpg';
export const ONBOARDING_HERO_IMAGE = '/src/assets/images/aura_onboarding_hero_1798563999158.jpg';

const SCIENCE_IMG = '/src/assets/images/discover_science_1798563999362.jpg';
const HISTORY_IMG = '/src/assets/images/discover_history_1798563999727.jpg';
const TECH_IMG = '/src/assets/images/discover_tech_1798564000637.jpg';

export const DAILY_MOTIVATIONS = [
  'Small, deliberate progress beats ambitious plans left waiting for perfect conditions.',
  'Clarity comes from taking one honest step today rather than solving the whole quarter in your head.',
  'Protect twenty quiet minutes for what matters most before the day starts asking for everything else.',
  'Notice what gave you steady energy yesterday, and leave room for a little more of it today.',
];

export const DAILY_DISCOVERIES: DailyDiscovery[] = [
  {
    id: 'disc-science-prism',
    category: 'science',
    categoryLabel: 'Science of the Day',
    title: 'Why the Sky Looks Deep Violet-Blue to Instruments Yet Pale Blue to Us',
    subtitle: 'Rayleigh scattering meets the trichromatic biology of human cone cells.',
    body: [
      'Shorter wavelengths of sunlight scatter far more strongly in Earth’s atmosphere than longer red wavelengths — a relationship quantified by Lord Rayleigh in the 19th century where scattering scales inversely with the fourth power of wavelength.',
      'Mathematically, violet light scatters even more vigorously than blue light. So why does a clear midday sky appear blue rather than deep violet? Two reasons converge: the Sun emits slightly less violet photon flux than blue, and human retinal S-cones peak around 420–440 nm with overlapping sensitivity that blends violet and blue signals together.',
      'At sunset, sunlight traverses a much longer atmospheric path, scattering away most short wavelengths before the beam reaches your eyes and leaving warm amber, cream, and crimson tones behind.',
    ],
    takeaway: 'Every familiar color you see is a dialogue between physics outside your eyes and neural interpretation inside them.',
    publishedDate: 'December 2026',
    evidenceLevel: 'Established Evidence',
    imageUrl: SCIENCE_IMG,
    sources: [
      { label: 'NASA Space Place — Why Is the Sky Blue?', url: 'https://spaceplace.nasa.gov/blue-sky/en/' },
      { label: 'HyperPhysics — Rayleigh Scattering', url: 'https://hyperphysics.phy-astr.gsu.edu/hbase/atmos/blusky.html' },
    ],
    relatedTopics: ['Optics', 'Atmospheric Physics', 'Human Vision'],
    readMinutes: 3,
  },
  {
    id: 'disc-history-dec29',
    category: 'history',
    categoryLabel: 'This Day in History',
    title: '1959: Richard Feynman Delivers “There’s Plenty of Room at the Bottom”',
    subtitle: 'A visionary Caltech talk that helped spark the field of nanotechnology.',
    body: [
      'On December 29, 1959, physicist Richard P. Feynman addressed the annual meeting of the American Physical Society at Caltech with a speculative lecture imagining machines capable of arranging individual atoms with precision.',
      'Feynman offered two $1,000 personal prizes: one for building a functioning electric motor smaller than 1/64th of an inch on each side, and another for shrinking the text of a book page by a factor of 25,000 so the entire Encyclopaedia Britannica could fit on the head of a pin. Both prizes were eventually claimed.',
      'While modern nanolithography and scanning tunneling microscopy took decades of engineering to arrive, Feynman’s framing taught generations of scientists to treat physical limits as questions rather than walls.',
    ],
    takeaway: 'Breakthrough technologies often begin with someone asking, “Which assumption here is merely a habit of our current tools?”',
    publishedDate: 'Historical Archive · Dec 29',
    imageUrl: HISTORY_IMG,
    sources: [
      { label: 'Caltech Engineering & Science Archive (1960)', url: 'https://calteches.library.caltech.edu/1976/' },
      { label: 'National Nanotechnology Initiative', url: 'https://www.nano.gov/about-nanotechnology/what-is-nanotechnology' },
    ],
    relatedTopics: ['Physics History', 'Nanotechnology', 'Scientific Foresight'],
    readMinutes: 4,
    dateKey: '12-29',
  },
  {
    id: 'disc-person-curie',
    category: 'person',
    categoryLabel: 'Person of the Day',
    title: 'Katherine Johnson: Precision Under Extraordinary Pressure',
    subtitle: 'How one mathematician’s rigor guided human spaceflight through uncharted territory.',
    body: [
      'Working at NASA’s Langley Research Center, Katherine Johnson calculated the orbital trajectories for Alan Shepard’s 1961 flight, John Glenn’s historic Friendship 7 orbit, and the Apollo 11 lunar rendezvous — at a time when “computer” meant a human being verifying equations by hand.',
      'Before his 1962 launch, John Glenn famously asked engineers to have Johnson personally double-check the new IBM electronic computer’s numbers. When she confirmed the math held, he declared he was ready to fly.',
      'Johnson spent her early career navigating legal segregation and closed doors in academia, yet she consistently advocated to attend mission briefings so she could understand the exact problem behind every equation she solved.',
    ],
    takeaway: 'Ask to see the whole problem, not just the isolated task handed to you — understanding context turns competence into trust.',
    publishedDate: 'December 2026',
    sources: [
      { label: 'NASA Biography — Katherine Johnson', url: 'https://www.nasa.gov/content/katherine-johnson-biography' },
    ],
    relatedTopics: ['Orbital Mechanics', 'Leadership', 'Perseverance'],
    readMinutes: 3,
  },
  {
    id: 'disc-psych-testing-effect',
    category: 'psychology',
    categoryLabel: 'Psychology Fact of the Day',
    title: 'The Testing Effect vs. The Illusion of Fluency',
    subtitle: 'Why closing the book and recalling ideas beats highlighting them three times.',
    body: [
      'Cognitive psychology consistently demonstrates the testing effect (also called retrieval practice): actively pulling information from memory strengthens long-term retention far more reliably than passive rereading or highlighting.',
      'Passive review creates an “illusion of competence.” Because the text feels familiar on the page, learners overestimate how well they can recall it under real pressure. In landmark studies by Roediger and Karpicke (2006), students who practiced recalling passages remembered roughly 50% more a week later than peers who spent equal time re-reading.',
      'Common misconception check: “Learning styles” (visual vs. auditory learners needing matched instruction) lacks strong controlled evidence for improving exam outcomes. Matching the practice method to the subject itself — sketching diagrams for geometry, speaking aloud for languages — works far better.',
    ],
    takeaway: 'End every 25-minute study session by closing your notes and writing three key ideas purely from memory.',
    publishedDate: 'December 2026',
    evidenceLevel: 'Established Evidence',
    sources: [
      { label: 'Psychological Science — Roediger & Karpicke (2006)', url: 'https://journals.sagepub.com/doi/10.1111/j.1467-9280.2006.01693.x' },
      { label: 'APA — Evidence on Learning Styles Myths', url: 'https://www.apa.org/news/press/releases/2019/05/learning-styles-myth' },
    ],
    relatedTopics: ['Memory', 'Active Recall', 'Evidence-Based Study'],
    readMinutes: 3,
  },
  {
    id: 'disc-tech-verifiable-ai',
    category: 'tech',
    categoryLabel: 'Technology & AI Discovery',
    title: 'Photonic Computing and Optical Interconnects for Lower-Energy AI',
    subtitle: 'Using light instead of copper wires to move massive matrix workloads faster.',
    body: [
      'As AI systems grow larger, moving data between memory and compute chips consumes a surprising share of total energy — often dwarfing the arithmetic itself. Copper interconnects suffer electrical resistance and heat dissipation at high speeds.',
      'Optical interconnects and emerging silicon photonics transmit information using pulses of laser light guided through etched waveguides. Light travels with far lower attenuation over rack-scale distances and enables wavelength-division multiplexing, carrying multiple parallel streams down one fiber.',
      'Researchers and hardware teams continue evaluating hybrid optical-electrical architectures: electronics still excel at branching logic and storage, while photonics increasingly handles high-bandwidth data highways inside modern data centers.',
    ],
    takeaway: 'Major engineering leaps often happen in the connections between components, not just inside the headline processor.',
    publishedDate: 'Updated December 2026',
    evidenceLevel: 'Active Research',
    imageUrl: TECH_IMG,
    sources: [
      { label: 'MIT News — Photonics & Optical AI Chips', url: 'https://news.mit.edu/topic/photonics' },
      { label: 'IEEE Spectrum — Silicon Photonics Overview', url: 'https://spectrum.ieee.org/silicon-photonics' },
    ],
    relatedTopics: ['Computer Architecture', 'Optics', 'Energy Efficiency'],
    readMinutes: 4,
  },
  {
    id: 'disc-inspiration-resilience',
    category: 'inspiration',
    categoryLabel: 'Inspiration of the Day',
    title: 'How Margaret Hamilton’s “Impossible” Edge-Case Check Saved Apollo 11',
    subtitle: 'Calm engineering discipline when alarms started flashing three minutes before landing.',
    body: [
      'Leading software engineering for the Apollo flight computer at MIT Instrumentation Laboratory, Margaret Hamilton insisted on writing strict priority-scheduling safeguards against human error — even after skeptics argued that highly trained astronauts would never accidentally flip a switch mid-flight.',
      'Just minutes before Eagle touched down on the Moon in July 1969, an overloaded rendezvous radar triggered repeated 1202 and 1201 program alarms. Because Hamilton’s team had designed asynchronous executive software that could shed low-priority displays and preserve critical landing guidance, Mission Control gave the go-ahead to land.',
      'Practical lesson: resilience rarely looks dramatic in the moment. It looks like building calm fallback habits before stress arrives.',
    ],
    takeaway: 'Write down one small safeguard today for the moment your schedule or focus unexpectedly slips this week.',
    publishedDate: 'December 2026',
    sources: [
      { label: 'NASA — Margaret Hamilton & Apollo Software', url: 'https://www.nasa.gov/image-article/margaret-hamilton-apollo-software/' },
    ],
    relatedTopics: ['Resilience', 'Systems Thinking', 'Calm Under Pressure'],
    readMinutes: 3,
  },
];

export const MINI_CHALLENGES: MiniChallenge[] = [
  {
    id: 'ch-explain-simple',
    title: 'The 90-Second Plain Explanation',
    category: 'Communication',
    duration: '2 min',
    instruction: 'Pick one concept you are currently studying or working on. Explain it aloud as if to a curious 12-year-old, without using industry jargon.',
    reflection: 'Where did you pause or reach for a buzzword? That spot is the exact idea worth clarifying next.',
    completedDates: [],
  },
  {
    id: 'ch-single-task',
    title: 'One Distraction-Free Block',
    category: 'Focus',
    duration: '20 min',
    instruction: 'Set a 20-minute timer, place your phone out of reach, and work on one concrete subtask without switching tabs.',
    reflection: 'Notice how long it took your mind to settle after the first three minutes.',
    completedDates: [],
  },
  {
    id: 'ch-five-words',
    title: 'Precision Vocabulary Practice',
    category: 'Language',
    duration: '5 min',
    instruction: 'Choose three precise words you rarely use (e.g., lucid, pragmatic, nascent) and write one realistic sentence about your week using each.',
    reflection: 'Specific nouns and verbs make writing calmer and clearer.',
    completedDates: [],
  },
  {
    id: 'ch-logic-puzzle',
    title: 'Logic Warm-Up: The Three Switches',
    category: 'Critical Thinking',
    duration: '3 min',
    instruction: 'Three switches outside a closed room control three incandescent bulbs inside. You may enter the room only once. How do you match every switch to its bulb?',
    reflection: 'Hint: Light is not the only observable property of a bulb that has been on for five minutes.',
    completedDates: [],
  },
];

export const DAILY_QUIZ: QuizQuestion[] = [
  {
    id: 'quiz-1',
    subject: 'Cognitive Psychology',
    difficulty: 'Foundational',
    question: 'Which study technique consistently produces stronger long-term memory than passive rereading?',
    options: [
      'Highlighting key paragraphs in two colors',
      'Active retrieval practice (testing yourself from memory)',
      'Reading the same summary three times in a row',
      'Transcribing slides word for word',
    ],
    correctIndex: 1,
    explanation:
      'Retrieval practice strengthens neural access pathways and exposes gaps masked by the illusion of fluency.',
    sourceLabel: 'Roediger & Karpicke (2006)',
    sourceUrl: 'https://journals.sagepub.com/doi/10.1111/j.1467-9280.2006.01693.x',
  },
  {
    id: 'quiz-2',
    subject: 'Physics',
    difficulty: 'Intermediate',
    question: 'Why does a clear midday sky appear blue rather than deep violet to human observers?',
    options: [
      'Nitrogen gas completely absorbs all violet photons',
      'Violet light does not scatter in Earth’s atmosphere',
      'Solar spectrum balance plus overlapping cone sensitivity in human eyes',
      'Clouds reflect only blue wavelengths downward',
    ],
    correctIndex: 2,
    explanation:
      'Violet scatters even more strongly than blue, but the Sun emits less violet light and human S/M/L cones interpret the blend as sky blue.',
    sourceLabel: 'NASA Space Place',
    sourceUrl: 'https://spaceplace.nasa.gov/blue-sky/en/',
  },
  {
    id: 'quiz-3',
    subject: 'History of Science',
    difficulty: 'Intermediate',
    question: 'Whose December 29, 1959 lecture famously launched modern thinking about nanotechnology?',
    options: ['Niels Bohr', 'Richard Feynman', 'Alan Turing', 'Grace Hopper'],
    correctIndex: 1,
    explanation:
      'Feynman’s Caltech talk “There’s Plenty of Room at the Bottom” envisioned manipulating matter atom by atom.',
    sourceLabel: 'Caltech Archive',
    sourceUrl: 'https://calteches.library.caltech.edu/1976/',
  },
  {
    id: 'quiz-4',
    subject: 'Spaceflight',
    difficulty: 'Foundational',
    question: 'What design feature in the Apollo 11 flight software kept the landing on track during 1202 alarms?',
    options: [
      'Automatic switch to manual paper charts',
      'Priority-based scheduling that preserved critical landing tasks',
      'Restarting the lunar engine three times',
      'Disconnecting the guidance computer completely',
    ],
    correctIndex: 1,
    explanation:
      'Hamilton’s team engineered asynchronous priority displays so essential descent guidance continued even under overload.',
    sourceLabel: 'NASA Archive',
    sourceUrl: 'https://www.nasa.gov/image-article/margaret-hamilton-apollo-software/',
  },
  {
    id: 'quiz-5',
    subject: 'Computing',
    difficulty: 'Deep Dive',
    question: 'What is a primary engineering advantage of optical interconnects over copper traces in large data centers?',
    options: [
      'Zero need for any electrical power anywhere',
      'Lower signal attenuation and heat at high bandwidth over distance',
      'Photons can be stored indefinitely like SRAM cells',
      'Optical fibers eliminate the need for cooling fans globally',
    ],
    correctIndex: 1,
    explanation:
      'Optical links carry parallel wavelengths of light with less resistive loss and heat than high-frequency copper links.',
    sourceLabel: 'IEEE Spectrum',
    sourceUrl: 'https://spectrum.ieee.org/silicon-photonics',
  },
];

export const SKILL_GUIDES: SkillGuide[] = [
  {
    id: 'sk-confidence',
    title: 'Grounded Confidence',
    summary: 'Build trust in yourself by keeping small, observable promises rather than repeating vague affirmations.',
    keyPrinciple: 'Evidence beats pep talks.',
    practiceStep: 'Pick one 10-minute commitment today and complete it exactly when promised.',
    completedSteps: false,
  },
  {
    id: 'sk-time',
    title: 'Time & Attention Design',
    summary: 'Protect deep work blocks around your real energy curve instead of trying to pack every hour evenly.',
    keyPrinciple: 'Schedule priorities, not leftovers.',
    practiceStep: 'Identify your top 90-minute focus window tomorrow and guard it from low-stakes messages.',
    completedSteps: false,
  },
  {
    id: 'sk-speaking',
    title: 'Public Speaking & Clarity',
    summary: 'Open with the core point in one sentence, slow down by 10%, and let brief pauses replace filler words.',
    keyPrinciple: 'Pauses sound like composure, not hesitation.',
    practiceStep: 'Record or speak a 60-second summary of your project with deliberate pauses between points.',
    completedSteps: false,
  },
  {
    id: 'sk-decision',
    title: 'Structured Decision-Making',
    summary: 'Separate reversible choices from irreversible ones, and write down your top assumption before committing.',
    keyPrinciple: 'Move quickly on two-way doors.',
    practiceStep: 'Take one pending decision and list: worst realistic outcome, recovery plan, and next tiny test.',
    completedSteps: false,
  },
  {
    id: 'sk-leadership',
    title: 'Calm Leadership',
    summary: 'Lead through clarity of expectations, listening before steering, and giving credit specifically.',
    keyPrinciple: 'Clarity is kindness.',
    practiceStep: 'State the goal, owner, and “done looks like” explicitly in your next team message.',
    completedSteps: false,
  },
  {
    id: 'sk-emotional',
    title: 'Emotional Awareness',
    summary: 'Name specific emotions (“overwhelmed by ambiguity” vs. “bad”) to reduce reactivity and choose a response.',
    keyPrinciple: 'Naming creates breathing room.',
    practiceStep: 'Pause once this afternoon to label your current energy level and what is driving it.',
    completedSteps: false,
  },
];

export const RELATIONSHIP_GUIDES: RelationshipGuide[] = [
  {
    id: 'rel-misunderstanding',
    topic: 'Handling Misunderstandings',
    summary: 'Check shared meaning before defending intent. Most arguments escalate when two people answer different questions.',
    healthyApproach: [
      'Mirror back what you heard in plain words before sharing your view.',
      'Separate observed facts from the story you inferred about them.',
      'Ask one curious question: “What did that sound like from your side?”',
    ],
    avoidPattern: 'Assuming malice, mind-reading, or bringing up unrelated past issues mid-conversation.',
    examplePhrase: '“I think I missed part of what mattered to you there — can we rewind so I hear it accurately?”',
  },
  {
    id: 'rel-boundaries',
    topic: 'Setting Healthy Boundaries',
    summary: 'A clear boundary explains what you will do to protect your energy and values — without trying to control the other person.',
    healthyApproach: [
      'State your limit kindly and plainly, without over-explaining or apologizing excessively.',
      'Pair a “no” with what you realistically can offer when appropriate.',
      'Stay steady if someone is briefly disappointed; discomfort does not mean a boundary is wrong.',
    ],
    avoidPattern: 'Giving silent resentment instead of naming limits early, or issuing ultimatums to force compliance.',
    examplePhrase: '“I want to help with this, and I need to log off by 8 PM tonight — I can review it first thing tomorrow.”',
  },
  {
    id: 'rel-disagreements',
    topic: 'Navigating Disagreements Calmly',
    summary: 'Aim for clarity and mutual respect rather than “winning” the round.',
    healthyApproach: [
      'Agree on a short pause if voices rise or tension spikes (“Let’s take 20 minutes and come back”).',
      'Use “I” statements tied to concrete situations instead of global labels (“You always…”).',
      'Name one point of shared ground before debating differences.',
    ],
    avoidPattern: 'Sarcasm, scorekeeping, or refusing to repair after a tense exchange.',
    examplePhrase: '“We care about getting this right, even if we see the steps differently. Here is what worries me most.”',
  },
  {
    id: 'rel-listening',
    topic: 'Active Listening',
    summary: 'Give someone the rare experience of being heard without immediately rushing to fix or advise.',
    healthyApproach: [
      'Put away screens and let brief silences finish a thought.',
      'Ask: “Would you like to vent, brainstorm ideas, or just think out loud together?”',
      'Validate effort and feeling honestly without faking agreement.',
    ],
    avoidPattern: 'Rehearsing your comeback while they are still talking or hijacking with your own story.',
    examplePhrase: '“That sounds genuinely draining to juggle. Do you want a sounding board or practical options right now?”',
  },
];

export function createInitialSeedState(): AuraAppState {
  const today = toLocalDateKey();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = toLocalDateKey(yesterdayDate);
  const twoDaysAgoDate = new Date();
  twoDaysAgoDate.setDate(twoDaysAgoDate.getDate() - 2);
  const twoDaysAgo = toLocalDateKey(twoDaysAgoDate);
  const threeDaysAgoDate = new Date();
  threeDaysAgoDate.setDate(threeDaysAgoDate.getDate() - 3);
  const threeDaysAgo = toLocalDateKey(threeDaysAgoDate);
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = toLocalDateKey(tomorrowDate);

  const detectedTz =
    typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' : 'UTC';

  return {
    profile: {
      name: 'Maya',
      email: 'maya@example.com',
      avatarInitials: 'M',
      avatarAccent: '#8B7CF6',
      bio: 'Curious builder, lifelong learner, and working toward calmer daily routines.',
      interests: ['Science & Space', 'Computer Science', 'Psychology', 'Clear Communication'],
      learningStyle: 'practical',
      preferredLanguage: 'English',
      timeZone: detectedTz,
      enabledCategories: ['science', 'history', 'person', 'psychology', 'tech', 'inspiration'],
      memoryEnabled: true,
      allowJournalContext: false,
      onboarded: false,
      authMode: 'local-guest',
      createdAt: new Date().toISOString(),
    },
    theme: 'dark',
    memories: [
      {
        id: 'mem-1',
        category: 'academic',
        content: 'Studying database systems (SQL joins, normalization, and indexing) for upcoming exams.',
        sensitive: false,
        source: 'user',
        createdAt: threeDaysAgo,
        updatedAt: threeDaysAgo,
      },
      {
        id: 'mem-2',
        category: 'preference',
        content: 'Prefers concise, structured explanations with one practical example before deep theory.',
        sensitive: false,
        source: 'user',
        createdAt: twoDaysAgo,
        updatedAt: twoDaysAgo,
      },
      {
        id: 'mem-3',
        category: 'goal',
        content: 'Building confidence in speaking clearly during technical presentations and team discussions.',
        sensitive: false,
        source: 'user',
        createdAt: yesterday,
        updatedAt: yesterday,
      },
    ],
    conversations: [
      {
        id: 'conv-welcome',
        title: 'Planning a calm, focused week',
        mode: 'general',
        createdAt: today,
        updatedAt: today,
        messages: [
          {
            id: 'msg-welcome-1',
            role: 'assistant',
            mode: 'general',
            createdAt: new Date().toISOString(),
            content:
              'Welcome to AURA. I can help you think through decisions, break down complex concepts, practice clear communication, or turn natural notes into structured tasks.\n\nNotice how the Memory panel in Profile holds only information you approve — and I will never pretend to be a licensed therapist or doctor. What is occupying your mind most right now?',
          },
        ],
      },
    ],
    activeConversationId: 'conv-welcome',
    goals: [
      {
        id: 'goal-1',
        title: 'Master Core Database Systems',
        description: 'Build strong command of SQL querying, schema normalization, transactions, and query indexing.',
        horizon: 'short-term',
        category: 'Academics',
        deadline: new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10),
        milestones: [
          { id: 'ms-1', title: 'Complete normalization practice set (1NF–BCNF)', completed: true },
          { id: 'ms-2', title: 'Write 15 complex JOIN & subquery exercises', completed: false },
          { id: 'ms-3', title: 'Explain B-Tree vs. Hash indexing aloud', completed: false },
        ],
        reviewNote: 'Steady progress on theory; prioritize hands-on query drills this week.',
        createdAt: threeDaysAgo,
      },
      {
        id: 'goal-2',
        title: 'Speak with Calm Clarity in Groups',
        description: 'Deliver concise updates and practice pausing instead of rushing through ideas.',
        horizon: 'long-term',
        category: 'Communication',
        deadline: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
        milestones: [
          { id: 'ms-4', title: 'Lead a 5-minute project summary without notes', completed: true },
          { id: 'ms-5', title: 'Complete 6 two-minute speaking mini challenges', completed: false },
        ],
        reviewNote: 'Opening with the main takeaway first makes answers feel much calmer.',
        createdAt: twoDaysAgo,
      },
    ],
    habits: [
      {
        id: 'hab-1',
        title: '25-min focused study block',
        cadence: 'daily',
        targetTime: '09:00',
        category: 'Focus',
        completedDates: [threeDaysAgo, twoDaysAgo, yesterday],
        createdAt: threeDaysAgo,
      },
      {
        id: 'hab-2',
        title: 'Read one Daily Discovery',
        cadence: 'daily',
        targetTime: '12:30',
        category: 'Learning',
        completedDates: [threeDaysAgo, yesterday, today],
        createdAt: threeDaysAgo,
      },
      {
        id: 'hab-3',
        title: 'Evening gratitude & check-in',
        cadence: 'daily',
        targetTime: '21:15',
        category: 'Reflection',
        completedDates: [twoDaysAgo, yesterday],
        createdAt: threeDaysAgo,
      },
      {
        id: 'hab-4',
        title: 'Weekly plan & review',
        cadence: 'weekly',
        targetTime: '18:00',
        category: 'Strategy',
        completedDates: [threeDaysAgo],
        createdAt: threeDaysAgo,
      },
    ],
    tasks: [
      {
        id: 'task-1',
        title: 'Revise SQL JOINs and indexing examples',
        dueDate: today,
        dueTime: '19:00',
        recurrence: 'daily',
        priority: 'high',
        completed: false,
        reminderEnabled: true,
        notes: 'Close notes and write three queries from memory first.',
        createdAt: yesterday,
      },
      {
        id: 'task-2',
        title: 'Complete today’s 2-minute explanation challenge',
        dueDate: today,
        dueTime: '16:30',
        recurrence: 'none',
        priority: 'medium',
        completed: false,
        reminderEnabled: false,
        createdAt: today,
      },
      {
        id: 'task-3',
        title: 'Outline weekend reading notes',
        dueDate: tomorrow,
        dueTime: '10:30',
        recurrence: 'none',
        priority: 'low',
        completed: false,
        reminderEnabled: false,
        createdAt: today,
      },
    ],
    reminderHistory: [
      {
        id: 'rem-hist-1',
        taskId: 'task-1',
        taskTitle: 'Revise SQL JOINs and indexing examples',
        scheduledFor: `${yesterday} 19:00`,
        status: 'acknowledged',
        recordedAt: yesterday,
      },
    ],
    journalEntries: [
      {
        id: 'jr-1',
        date: yesterday,
        title: 'Quiet momentum after simplifying my list',
        mood: 'calm',
        gratitude: ['A quiet morning walk before checking notifications', 'A helpful conversation with a friend'],
        content:
          'Cutting my to-do list down to three real priorities removed the usual afternoon anxiety. Starting with the hardest SQL exercise before noon worked noticeably better than saving it for evening.',
        reflectionPrompt: 'What worked well today that I want to repeat tomorrow?',
        createdAt: yesterday,
        updatedAt: yesterday,
      },
    ],
    bookmarkedDiscoveryIds: ['disc-psych-testing-effect'],
    knowledgeNotes: [
      {
        id: 'note-1',
        title: 'Active Recall Study Rule',
        content:
          'At the end of a study block, close the book and write the three core ideas from memory before checking gaps. Familiarity is not the same as retention.',
        category: 'Insight',
        tags: ['learning', 'memory', 'study'],
        discoveryId: 'disc-psych-testing-effect',
        createdAt: yesterday,
      },
    ],
    quizAttempts: [
      {
        id: 'qa-1',
        date: twoDaysAgo,
        score: 4,
        total: 5,
        subjectSummary: 'Mixed daily quiz',
      },
    ],
    completedChallengeIds: [],
    completedSkillIds: [],
    weeklyReflections: [
      {
        id: 'wr-1',
        date: threeDaysAgo,
        wentWell: 'Protected morning focus blocks on three days in a row.',
        toImprove: 'Avoid checking messages immediately after waking up.',
        learned: 'Retrieval practice beats rereading highlighted notes.',
        nextFocus: 'Finish DBMS indexing exercises calmly before exam week.',
      },
    ],
    notifications: {
      enabled: false,
      morningBriefing: true,
      eveningReflection: true,
      taskReminders: true,
      quietHoursStart: '22:00',
      quietHoursEnd: '07:30',
      browserPermission:
        typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported',
    },
  };
}
