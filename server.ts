import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function buildAuraSystemInstruction(
  mode: string,
  memories: Array<{ category: string; content: string }>,
  journalSnippets: Array<{ date: string; summary: string }>,
  userName: string
): string {
  const modeGuidance =
    mode === 'study'
      ? 'Explain complex topics in clear, beginner-friendly language using structured examples and concrete analogies. Check understanding with one gentle follow-up question.'
      : mode === 'relationships'
      ? 'You are acting as a healthy relationships and communication mentor. Offer balanced perspectives, active listening techniques, clear boundary-setting scripts, and calm phrasing. Never encourage manipulation, controlling behavior, or emotional dependency.'
      : 'Act as a thoughtful, warm, grounded personal mentor and daily companion. Be empathetic yet honest — do not blindly agree with everything the user says. Offer practical, specific next steps rather than generic motivational clichés.';

  const memoryBlock =
    memories.length > 0
      ? `\n\nApproved Long-Term Personal Memories for ${userName || 'the user'}:\n${memories
          .map((m) => `- [${m.category}] ${m.content}`)
          .join('\n')}\nUse these naturally without awkwardly repeating them or asking for details already stored.`
      : '';

  const journalBlock =
    journalSnippets.length > 0
      ? `\n\nOpt-In Recent Journal Context:\n${journalSnippets
          .map((j) => `- (${j.date}) ${j.summary}`)
          .join('\n')}`
      : '';

  return `You are AURA, a personal AI mentor, life assistant, and daily knowledge companion for ${userName || 'the user'}.
${modeGuidance}

Boundaries:
- Do not pretend to be a licensed therapist, doctor, psychiatrist, or professional counselor. If someone shares signs of severe distress, crisis, or medical symptoms, gently encourage speaking with a qualified professional or trusted person.
- Never fabricate citations, news articles, research findings, or quotations.
- Keep responses well-structured, concise, readable on mobile, and warm without fluff or excessive emojis.
- If the user shares a durable preference, long-term goal, project, or milestone that would be useful to remember later, stay helpful and clear; you can naturally acknowledge it.${memoryBlock}${journalBlock}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/status', (_req, res) => {
    const aiConfigured = getGeminiClient() !== null;
    res.json({
      aiConfigured,
      phase: 1,
      persistenceMode: 'local-browser-storage',
      databaseConfigured: false,
    });
  });

  app.post('/api/ai/chat', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI_NOT_CONFIGURED',
        message: 'Live AI replies require a configured Gemini API key on the server.',
      });
      return;
    }

    const {
      message,
      history = [],
      mode = 'general',
      memories = [],
      journalSnippets = [],
      userName = '',
      memoryEnabled = true,
    } = req.body ?? {};

    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'INVALID_INPUT', message: 'Please enter a message.' });
      return;
    }

    try {
      const systemInstruction = buildAuraSystemInstruction(
        String(mode),
        memoryEnabled && Array.isArray(memories) ? memories.slice(0, 12) : [],
        Array.isArray(journalSnippets) ? journalSnippets.slice(0, 5) : [],
        typeof userName === 'string' ? userName.slice(0, 60) : ''
      );

      const safeHistory = Array.isArray(history) ? history.slice(-12) : [];
      const transcript = safeHistory
        .map((m: { role?: string; content?: string }) =>
          `${m.role === 'assistant' ? 'AURA' : userName || 'User'}: ${String(m.content || '').slice(0, 1500)}`
        )
        .join('\n\n');

      const promptInput = transcript
        ? `Previous conversation:\n${transcript}\n\nLatest message from ${userName || 'User'}:\n${message.trim()}`
        : message.trim();

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: promptInput,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'EMPTY_RESPONSE',
          message: 'The AI returned an empty response. Please try again.',
        });
        return;
      }

      // Optionally propose a candidate memory when memory is enabled
      let suggestedMemory: { category: string; content: string; sensitive: boolean } | null = null;
      if (memoryEnabled && message.trim().length > 18) {
        try {
          const memInteraction = await ai.interactions.create({
            model: 'gemini-helium',
            input: `Analyze this single user message and determine if it contains ONE durable, helpful personal fact worth remembering long-term (such as a long-term goal, academic/career interest, active project, routine/habit, learning preference, or important upcoming milestone). If not, return {"shouldRemember":false}. Message: "${message.trim().slice(0, 500)}"`,
            store: false,
            generation_config: { thinking_level: 'minimal' },
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  shouldRemember: { type: 'boolean' },
                  category: {
                    type: 'string',
                    description: 'One of: goal, project, academic, preference, habit, milestone, personal',
                  },
                  content: { type: 'string', description: 'Concise third-person or factual note under 120 chars.' },
                  sensitive: { type: 'boolean', description: 'True if about feelings, health, finances, or relationships.' },
                },
                required: ['shouldRemember'],
              },
            },
          });
          const parsed = JSON.parse(memInteraction.output_text?.trim() || '{}');
          if (parsed.shouldRemember && typeof parsed.content === 'string' && parsed.content.trim()) {
            suggestedMemory = {
              category: parsed.category || 'preference',
              content: parsed.content.trim().slice(0, 140),
              sensitive: Boolean(parsed.sensitive),
            };
          }
        } catch {
          // Non-fatal: omit memory suggestion if extraction fails
        }
      }

      res.json({ reply, suggestedMemory });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unable to reach AI service.';
      console.error('Gemini chat error:', errorMsg);
      res.status(502).json({
        error: 'AI_REQUEST_FAILED',
        message: 'Could not generate a response right now. Please try again in a moment.',
      });
    }
  });

  app.post('/api/ai/extract-task', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI_NOT_CONFIGURED',
        message: 'AI task extraction is unavailable because no Gemini API key is configured.',
      });
      return;
    }

    const { text, localDate } = req.body ?? {};
    if (!text || typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'INVALID_INPUT', message: 'Provide a task description.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Extract a structured task and reminder from this natural language note. Reference date: ${localDate || new Date().toISOString().slice(0, 10)}. User input: "${text.trim().slice(0, 400)}"`,
        store: false,
        generation_config: { thinking_level: 'minimal' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              dueDate: { type: 'string', description: 'YYYY-MM-DD or empty string if unclear' },
              dueTime: { type: 'string', description: 'HH:MM 24h or empty string if unclear' },
              recurrence: { type: 'string', description: 'none, daily, weekly, or custom' },
              priority: { type: 'string', description: 'low, medium, or high' },
              missingInfoQuestion: { type: 'string', description: 'Brief question if date or time is missing, else empty string' },
            },
            required: ['title', 'dueDate', 'dueTime', 'recurrence', 'priority', 'missingInfoQuestion'],
          },
        },
      });
      const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
      res.json(parsed);
    } catch (err) {
      console.error('Task extraction error:', err instanceof Error ? err.message : err);
      res.status(502).json({
        error: 'EXTRACTION_FAILED',
        message: 'Could not extract task details via AI.',
      });
    }
  });

  if (!isProduction) {
    const disableWsClientPlugin = {
      name: 'disable-vite-ws-client',
      transform(code: string, id: string) {
        if (id.includes('vite/dist/client/client.mjs')) {
          return code.replace(
            /createConnection:\s*\(\)\s*=>\s*new WebSocket\([^)]*\)/g,
            'createConnection: () => ({ OPEN: 1, readyState: 1, addEventListener() {}, removeEventListener() {}, send() {}, close() {} })'
          );
        }
      },
    };
    const vite = await createViteServer({
      plugins: [disableWsClientPlugin],
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AURA server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start AURA server:', err);
  process.exit(1);
});
