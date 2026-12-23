import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Baseline HTTP security headers (iframe-safe: no X-Frame-Options)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  next();
});

app.use(express.json({ limit: '4mb' }));

// Lightweight in-memory rate limiter for AI endpoints (30 req / min per IP)
const aiRateBuckets = new Map<string, { count: number; resetAt: number }>();
const AI_RATE_LIMIT = 30;
const AI_WINDOW_MS = 60_000;

function aiRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const bucket = aiRateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    aiRateBuckets.set(ip, { count: 1, resetAt: now + AI_WINDOW_MS });
    next();
    return;
  }
  if (bucket.count >= AI_RATE_LIMIT) {
    res.status(429).json({
      error: 'Too many AI requests. Please wait a moment and try again.',
    });
    return;
  }
  bucket.count += 1;
  next();
}

// Periodically clear expired rate-limit entries
setInterval(() => {
  const now = Date.now();
  for (const [ip, bucket] of aiRateBuckets.entries()) {
    if (now > bucket.resetAt) aiRateBuckets.delete(ip);
  }
}, 5 * 60_000).unref();

// Modular AI Provider abstraction — easily swappable to Ollama/Llama for local deployments
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return aiClient;
}

function mapAiError(err: unknown, fallback: string): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : fallback;
  if (/API_KEY_INVALID|PERMISSION_DENIED|\b403\b/i.test(raw)) {
    return {
      status: 503,
      message: 'Please check your GEMINI_API_KEY in Settings > Secrets (or your local .env file).',
    };
  }
  if (/RESOURCE_EXHAUSTED|\b429\b|quota/i.test(raw)) {
    return {
      status: 429,
      message: 'AI quota reached for now. Please try again shortly or review your API billing tier.',
    };
  }
  if (/NOT_FOUND|\b404\b/i.test(raw)) {
    return {
      status: 502,
      message: 'Configured AI model is currently unavailable. Please try again later.',
    };
  }
  return { status: 502, message: fallback };
}

const chatSchema = z.object({
  message: z.string().trim().min(1).max(600),
  useUserContext: z.boolean().default(true),
  context: z
    .object({
      firstName: z.string().max(40),
      age: z.number().min(10).max(120).optional(),
      gender: z.enum(['male', 'female']).optional(),
      weightKg: z.number().min(25).max(300).optional(),
      heightCm: z.number().min(80).max(260).optional(),
      goals: z.array(z.string().max(80)).max(10).optional(),
      experience: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
      caloriesKcal: z.number().min(0).max(20000),
      steps: z.number().min(0).max(200000),
      activeMinutes: z.number().min(0).max(1440),
      waterLiters: z.number().min(0).max(20),
      weeklySessionsDone: z.number().min(0).max(50),
      weeklySessionGoal: z.number().min(1).max(30),
      totalDistanceKm: z.number().min(0).max(500),
      nutritionCalories: z.number().min(0).max(15000),
      proteinG: z.number().min(0).max(1000),
      completedHabits: z.number().min(0).max(50),
      totalHabits: z.number().min(0).max(50),
      latestWeightKg: z.number().min(20).max(300).optional(),
    })
    .optional(),
  history: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().max(900) })).max(10).optional(),
});

const foodEstimateSchema = z
  .object({
    description: z.string().trim().min(2).max(300),
    imageBase64: z.string().max(3_500_000).optional(),
    imageMimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']).optional(),
  })
  .refine(
    (data) => (!data.imageBase64 && !data.imageMimeType) || Boolean(data.imageBase64 && data.imageMimeType),
    { message: 'Both imageBase64 and imageMimeType must be provided together.' },
  );

const mealEstimateOutputSchema = z.object({
  name: z.string().min(1).max(100),
  serving: z.string().min(1).max(64),
  calories: z.number().min(0).max(10000),
  proteinG: z.number().min(0).max(500),
  carbsG: z.number().min(0).max(1000),
  fatG: z.number().min(0).max(500),
  note: z.string().max(240),
});

const weeklyReportSchema = z.object({
  firstName: z.string().max(40),
  weeklyMinutes: z.array(z.number().min(0).max(1440)).min(1).max(14),
  weeklyDistancesKm: z.array(z.number().min(0).max(200)).min(1).max(14),
  weeklyCalories: z.array(z.number().min(0).max(10000)).min(1).max(14),
  habitCompletionPct: z.number().min(0).max(100),
  sleepAvgHours: z.number().min(0).max(16),
});

function sumNumbers(values: number[]): number {
  return Math.round(values.reduce((acc, n) => acc + n, 0) * 10) / 10;
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'thrive-2.0',
    aiProvider: process.env.AI_PROVIDER || 'gemini-server',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    database: 'firebase-firestore',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/download-zip', (_req, res) => {
  const zipPath = path.resolve(__dirname, 'thrive-2.0.zip');
  if (!zipPath.startsWith(__dirname + path.sep) || !fs.existsSync(zipPath)) {
    res.status(404).json({ error: 'Project archive not found.' });
    return;
  }
  res.download(zipPath, 'thrive-2.0.zip');
});

app.post('/api/ai/chat', aiRateLimiter, async (req, res) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid chat request.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'AI Coach key is not configured. Check your API key in Settings > Secrets.',
    });
    return;
  }

  const { message, useUserContext, context, history = [] } = parsed.data;
  let metricsBlock = 'User chose not to share live fitness stats for this prompt.';
  if (useUserContext && context) {
    const goalCompletionPct = Math.min(
      100,
      Math.round((context.weeklySessionsDone / context.weeklySessionGoal) * 100),
    );
    metricsBlock = [
      `Member: ${context.firstName}`,
      `Today: ${context.caloriesKcal} kcal burned, ${context.steps} steps, ${context.activeMinutes} active min, ${context.waterLiters} L water`,
      `Weekly Sessions: ${context.weeklySessionsDone}/${context.weeklySessionGoal} (${goalCompletionPct}%)`,
      `Running/Activity Distance: ${context.totalDistanceKm.toFixed(1)} km`,
      `Nutrition Today: ${context.nutritionCalories} kcal, ${context.proteinG} g protein`,
      `Habits Completed: ${context.completedHabits}/${context.totalHabits}`,
      ...(context.age ? [`Age: ${context.age}`] : []),
      ...(context.gender ? [`Gender: ${context.gender}`] : []),
      ...(context.weightKg ? [`Current weight: ${context.weightKg.toFixed(1)} kg`] : []),
      ...(context.heightCm ? [`Height: ${context.heightCm} cm`] : []),
      ...(context.goals?.length ? [`Personal goals: ${context.goals.join(', ')}`] : []),
      ...(context.experience ? [`Fitness experience: ${context.experience}`] : []),
      ...(context.latestWeightKg ? [`Latest logged weight: ${context.latestWeightKg.toFixed(1)} kg`] : []),
    ].join('\n');
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-3.8-flash',
      system_instruction:
        'You are THRIVE, the user’s personal mental-wellbeing and fitness coach. Support both emotional well-being and physical fitness equally, and connect them thoughtfully when relevant (for example, stress, motivation, rest, recovery, sustainable exercise and confidence). Be warm, attentive, non-judgmental and genuinely conversational. Remember and use the supplied recent conversation history so the user does not need to repeat themselves. Personalize advice using the member profile, goals, fitness experience and current metrics only when context sharing is enabled. Ask one focused follow-up question when important details are missing. For workouts, adapt intensity to experience, goals, energy and recovery; include warm-up, realistic sets/reps or duration, and rest where useful. For mental well-being, validate feelings and offer practical, manageable coping steps without pretending to provide therapy. Never shame, diagnose, prescribe medical diets, encourage extreme restriction or exercise through pain, or replace healthcare professionals. For severe symptoms or immediate safety concerns, encourage prompt professional or emergency support. Reply in clear, concise, helpful language, usually 3-6 short lines. Never invent personal stats or claim to know information not provided.',
      input: `Personal context (only shared with permission):\n${metricsBlock}\n\nRecent conversation:\n${history.map((item) => `${item.role}: ${item.content}`).join('\\n')}\n\nCurrent user message: ${message}`,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'Empty response from AI Coach.' });
      return;
    }
    res.json({ reply });
  } catch (err: unknown) {
    const mapped = mapAiError(err, 'Unable to reach AI Coach.');
    console.error('AI Coach error:', err instanceof Error ? err.message : err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/ai/food-estimate', aiRateLimiter, async (req, res) => {
  const parsed = foodEstimateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid meal estimation request.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'AI estimation is unavailable because GEMINI_API_KEY is not configured.',
    });
    return;
  }

  const { description, imageBase64, imageMimeType } = parsed.data;
  const cleanedBase64 = imageBase64 ? imageBase64.replace(/^data:image\/[a-z]+;base64,/i, '') : undefined;
  const input =
    cleanedBase64 && imageMimeType
      ? [
          { type: 'image' as const, mime_type: imageMimeType, data: cleanedBase64 },
          {
            type: 'text' as const,
            text: `Provide an approximate, conservative nutritional estimate for this meal: "${description}". Clearly label serving size.`,
          },
        ]
      : `Provide an approximate nutritional estimate for this meal: "${description}".`;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-3.8-flash',
      system_instruction:
        'Estimate approximate meal macros conservatively as JSON. These are rough estimates, not clinical lab measurements.',
      input,
      // Keep food estimates fast: this is a straightforward macro estimate,
      // so use the model's lowest reasoning setting instead of default thinking.
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            serving: { type: 'string' },
            calories: { type: 'number' },
            proteinG: { type: 'number' },
            carbsG: { type: 'number' },
            fatG: { type: 'number' },
            note: { type: 'string' },
          },
          required: ['name', 'serving', 'calories', 'proteinG', 'carbsG', 'fatG', 'note'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'No nutrition estimate returned.' });
      return;
    }
    const candidate = JSON.parse(raw);
    const validated = mealEstimateOutputSchema.safeParse(candidate);
    if (!validated.success) {
      res.status(502).json({ error: 'Nutrition estimate format was invalid. Please try again.' });
      return;
    }
    res.json({ estimate: validated.data });
  } catch (err: unknown) {
    const mapped = mapAiError(err, 'Unable to estimate meal macros.');
    console.error('Food estimate error:', err instanceof Error ? err.message : err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/ai/weekly-report', aiRateLimiter, async (req, res) => {
  const parsed = weeklyReportSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid report payload.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'AI weekly report requires GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  // Deterministic backend math — never delegate sums/averages to the LLM
  const totalMinutes = sumNumbers(parsed.data.weeklyMinutes);
  const totalDistanceKm = sumNumbers(parsed.data.weeklyDistancesKm);
  const totalCalories = sumNumbers(parsed.data.weeklyCalories);
  const avgMinutes = Math.round(totalMinutes / Math.max(1, parsed.data.weeklyMinutes.length));

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-3.8-flash',
      system_instruction:
        'You are THRIVE, summarizing a member’s weekly fitness progress in 3 crisp, uplifting sentences with 1 actionable suggestion for next week. Reference the exact pre-calculated totals provided without altering them.',
      input: `Member: ${parsed.data.firstName}
Total active minutes: ${totalMinutes} min (daily avg ${avgMinutes} min)
Total distance: ${totalDistanceKm} km
Total calories burned: ${totalCalories} kcal
Habit completion rate: ${parsed.data.habitCompletionPct}%
Average sleep duration: ${parsed.data.sleepAvgHours.toFixed(1)} hrs`,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const summary = interaction.output_text?.trim();
    if (!summary) {
      res.status(502).json({ error: 'Could not generate weekly report.' });
      return;
    }

    res.json({
      summary,
      totals: { totalMinutes, totalDistanceKm, totalCalories, avgMinutes },
    });
  } catch (err: unknown) {
    const mapped = mapAiError(err, 'Unable to generate weekly summary.');
    console.error('Weekly report error:', err instanceof Error ? err.message : err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// Unknown API routes return clean JSON 404
app.all('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Handle malformed JSON bodies cleanly without leaking stack traces
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: 'Invalid JSON request body.' });
    return;
  }
  next(err);
});

async function startServer() {
  const PORT = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    // Serve a lightweight zero-WebSocket /@vite/client shim so CSS modules
    // (Tailwind, Leaflet) keep working with updateStyle/removeStyle while
    // eliminating Vite's failing WebSocket HMR connection inside the proxy.
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function injectQuery(url) {
  return url;
}
export class ErrorOverlay extends HTMLElement {}
`);
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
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
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`THRIVE 2.0 server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start THRIVE 2.0 server:', err);
  process.exit(1);
});
