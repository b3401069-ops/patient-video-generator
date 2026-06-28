import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import { generatePatientEducationVideo } from '../scripts/generateVideo';

const app = express();
const PORT = Number(process.env.API_PORT || process.env.PORT || 3001);
const MAX_TEXT_LENGTH = Number(process.env.API_MAX_TEXT_LENGTH || 12000);
const RATE_LIMIT_WINDOW_MS = Number(process.env.API_RATE_LIMIT_WINDOW_MS || 60_000);
const RATE_LIMIT_MAX = Number(process.env.API_RATE_LIMIT_MAX || 5);
const API_AUTH_TOKEN = process.env.API_AUTH_TOKEN;
const REQUIRE_AUTH = process.env.API_REQUIRE_AUTH === 'true' || process.env.NODE_ENV === 'production';

type ClientBucket = {
  count: number;
  resetAt: number;
};

const rateLimitBuckets = new Map<string, ClientBucket>();

function parseCsv(value: string | undefined): string[] {
  return (value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

const allowedOrigins = parseCsv(process.env.API_CORS_ORIGINS);
const defaultDevOrigins = new Set([
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3001',
]);

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.length > 0) {
        return callback(null, allowedOrigins.includes(origin));
      }
      return callback(null, defaultDevOrigins.has(origin));
    },
  })
);
app.use(express.json({ limit: process.env.API_JSON_LIMIT || '1mb' }));

function getClientId(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function rateLimit(req: Request, res: Response, next: NextFunction): void {
  const now = Date.now();
  const clientId = getClientId(req);
  const bucket = rateLimitBuckets.get(clientId);

  if (!bucket || bucket.resetAt <= now) {
    rateLimitBuckets.set(clientId, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return next();
  }

  if (bucket.count >= RATE_LIMIT_MAX) {
    const retryAfterSeconds = Math.ceil((bucket.resetAt - now) / 1000);
    res.setHeader('Retry-After', String(retryAfterSeconds));
    res.status(429).json({
      error: 'Too many requests',
      retryAfterSeconds,
    });
    return;
  }

  bucket.count += 1;
  next();
}

function authenticate(req: Request, res: Response, next: NextFunction): void {
  if (!API_AUTH_TOKEN) {
    if (REQUIRE_AUTH) {
      res.status(503).json({
        error: 'API authentication is required but API_AUTH_TOKEN is not configured',
      });
      return;
    }
    next();
    return;
  }

  const authHeader = req.header('authorization') || '';
  const bearerToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length).trim()
    : '';
  const apiKey = req.header('x-api-key') || '';

  if (bearerToken !== API_AUTH_TOKEN && apiKey !== API_AUTH_TOKEN) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  next();
}

function pickSafeOptions(options: any) {
  return {
    fps: Number(options?.fps || process.env.VIDEO_FPS || 30),
    width: Number(options?.width || process.env.VIDEO_WIDTH || 1920),
    height: Number(options?.height || process.env.VIDEO_HEIGHT || 1080),
    generateImages: options?.generateImages !== false,
    generateAudio: options?.generateAudio !== false,
    useGPT: options?.useGPT !== false,
    llmConfig: options?.llmConfig,
  };
}

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    authConfigured: Boolean(API_AUTH_TOKEN),
  });
});

app.use('/api', rateLimit, authenticate);

app.post('/api/generate', async (req, res) => {
  const { text, options = {} } = req.body || {};

  if (typeof text !== 'string' || text.trim().length === 0) {
    return res.status(400).json({ error: 'text is required' });
  }

  if (text.length > MAX_TEXT_LENGTH) {
    return res.status(413).json({
      error: 'text is too long',
      maxLength: MAX_TEXT_LENGTH,
    });
  }

  const jobId = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  const outputPath = `out/video-${jobId}.mp4`;
  const safeOptions = pickSafeOptions(options);

  console.log(`Received video generation request ${jobId}; text length=${text.length}`);

  generatePatientEducationVideo({
    text,
    outputPath,
    ...safeOptions,
  })
    .then(() => {
      console.log(`Video generation completed: ${outputPath}`);
    })
    .catch((error) => {
      console.error(`Video generation failed for ${jobId}:`, error);
    });

  return res.status(202).json({
    message: 'Video generation started',
    jobId,
    outputPath,
    estimatedDuration: Math.ceil(text.length / 10),
  });
});

app.get('/api/scenes/:id', (req, res) => {
  const { id } = req.params;

  res.json({
    id,
    scenes: [
      {
        type: 'title',
        title: 'Preview',
        duration: 90,
      },
    ],
  });
});

app.use((error: any, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next(error);
  if (error?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'request body is too large' });
  }
  console.error('API error:', error);
  return res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Patient education video API listening on http://localhost:${PORT}`);
  console.log(`Health: GET http://localhost:${PORT}/health`);
  console.log(`Generate: POST http://localhost:${PORT}/api/generate`);

  if (!API_AUTH_TOKEN) {
    console.warn(
      'API_AUTH_TOKEN is not configured. Set API_REQUIRE_AUTH=true in shared or production environments.'
    );
  }
});
