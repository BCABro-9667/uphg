import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { CANDIDATES, CUTOFF_MARKS } from './src/data/candidates.ts';
import { isValidPinFormat, verifyPin } from './src/utils/registry.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const SESSION_SALT = crypto.randomBytes(32).toString('hex');

function getConfiguredPin(): string {
  const envPin = process.env.ACCESS_PIN?.trim() ?? '';
  if (isValidPinFormat(envPin)) {
    return envPin;
  }
  return '202501';
}

function createSessionToken(pin: string): string {
  const issuedAt = String(Date.now());
  const sig = crypto
    .createHmac('sha256', `${SESSION_SALT}:${pin}`)
    .update(issuedAt)
    .digest('hex');
  return `${issuedAt}.${sig}`;
}

function isValidSessionToken(token: string | undefined, pin: string): boolean {
  if (!token) return false;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return false;
  const issuedAt = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!/^\d+$/.test(issuedAt) || !/^[0-9a-f]{64}$/.test(sig)) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', `${SESSION_SALT}:${pin}`)
    .update(issuedAt)
    .digest('hex');
  return crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expected, 'hex'));
}

function safeEqualPin(input: string, expected: string): boolean {
  if (!isValidPinFormat(input) || !isValidPinFormat(expected)) {
    return false;
  }
  const a = Buffer.from(input, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b) && verifyPin(input, expected);
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.post('/api/verify-pin', (req, res) => {
    const rawPin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    const expectedPin = getConfiguredPin();

    if (!isValidPinFormat(rawPin)) {
      res.status(400).json({ error: 'Enter all 6 numeric digits to continue.' });
      return;
    }

    if (!safeEqualPin(rawPin, expectedPin)) {
      res.status(401).json({ error: 'Incorrect 6-digit PIN. Please try again.' });
      return;
    }

    const token = createSessionToken(expectedPin);
    res.json({
      token,
      candidates: CANDIDATES,
      cutoffMarks: CUTOFF_MARKS,
    });
  });

  app.get('/api/registry', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
    const expectedPin = getConfiguredPin();

    if (!isValidSessionToken(token, expectedPin)) {
      res.status(401).json({ error: 'Session locked. Please enter the 6-digit PIN.' });
      return;
    }

    res.json({
      candidates: CANDIDATES,
      cutoffMarks: CUTOFF_MARKS,
    });
  });

  const distDir = path.resolve(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production' || !process.argv[1]?.includes('tsx');

  if (isProd && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
