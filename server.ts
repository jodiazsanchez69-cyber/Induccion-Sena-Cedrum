import express from 'express';
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';
import { QUIZ_QUESTIONS, LIVE_DILEMMAS } from './src/data/senaContent.ts';
import type {
  ClientWsMessage,
  CompetencyKey,
  FichaSession,
  ServerWsMessage,
} from './src/types/session.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'sessions.json');

const SESSION_SIGNING_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const PREVIEW_INSTRUCTOR_SALT = 'sena_induccion_salt_2025';
const PREVIEW_INSTRUCTOR_USER_SHA256 =
  '08673858c9cdae9dd7d9dcb6db090706f3cde09cdad64e870794d366a37001cb';
const PREVIEW_INSTRUCTOR_SCRYPT_HEX =
  'b17547beeb0f97bc903bd8ac70e625e044e214dbd09676131328ec51630cbf808e47778be86fbc175524c5f0f9720a5f39b622bf9a2d13c9b44c7fdcdc677ded';

function safeCompareDigest(aHex: string, bHex: string): boolean {
  const bufA = Buffer.from(aHex, 'hex');
  const bufB = Buffer.from(bHex, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyInstructorCredentials(usernameInput: string, passwordInput: string): boolean {
  const normalizedUser = usernameInput.trim().toLowerCase();
  if (!normalizedUser || !passwordInput) return false;

  const envUser = process.env.INSTRUCTOR_USERNAME?.trim().toLowerCase();
  const envPass = process.env.INSTRUCTOR_PASSWORD;

  if (envUser && envPass) {
    const userHashA = crypto.createHash('sha256').update(normalizedUser).digest('hex');
    const userHashB = crypto.createHash('sha256').update(envUser).digest('hex');
    const passHashA = crypto.createHash('sha256').update(passwordInput).digest('hex');
    const passHashB = crypto.createHash('sha256').update(envPass).digest('hex');
    return safeCompareDigest(userHashA, userHashB) && safeCompareDigest(passHashA, passHashB);
  }

  const userDigest = crypto.createHash('sha256').update(normalizedUser).digest('hex');
  const userMatches = safeCompareDigest(userDigest, PREVIEW_INSTRUCTOR_USER_SHA256);
  const derivedHex = crypto
    .scryptSync(passwordInput, PREVIEW_INSTRUCTOR_SALT, 64)
    .toString('hex');
  const passMatches = safeCompareDigest(derivedHex, PREVIEW_INSTRUCTOR_SCRYPT_HEX);
  return userMatches && passMatches;
}

function signInstructorToken(username: string): string {
  const payload = {
    role: 'instructor',
    username,
    iat: Date.now(),
    exp: Date.now() + 12 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyInstructorToken(token: string | undefined): { username: string; role: string } | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      username?: string;
      exp?: number;
    };
    if (parsed.role !== 'instructor' || !parsed.username || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return { username: parsed.username, role: parsed.role };
  } catch {
    return null;
  }
}

interface SocketMeta {
  ws: WebSocket;
  sessionCode: string | null;
  participantId: string | null;
}

const sessions = new Map<string, FichaSession>();
const roomSockets = new Map<string, Set<SocketMeta>>();

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function createDefaultSession(
  code: string,
  programName = 'Análisis y Desarrollo de Software',
  centerName = 'Centro de Gestión y Desarrollo Tecnológico',
  instructorName = 'Instructor SENA'
): FichaSession {
  return {
    code: code.toUpperCase(),
    programName,
    centerName,
    instructorName,
    createdAt: new Date().toISOString(),
    activeDilemmaId: LIVE_DILEMMAS[0]?.id ?? null,
    criterionRevealed: false,
    pulseActive: true,
    pulsePrompt: '¿Cuál es tu compromiso principal como aprendiz SENA al iniciar esta formación?',
    evaluationOpen: true,
    votesByDilemma: {},
    reflections: [],
    evaluations: [],
    participants: {},
  };
}

function loadSessionsFromDisk(): void {
  try {
    ensureDataDir();
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Record<string, FichaSession>;
      for (const [code, sess] of Object.entries(parsed)) {
        // Reset online flags on cold boot until clients reconnect
        for (const p of Object.values(sess.participants)) {
          p.online = false;
        }
        sessions.set(code, sess);
      }
    }
  } catch (err) {
    console.error('Error reading sessions.json:', err);
  }

  if (!sessions.has('2945102')) {
    sessions.set('2945102', createDefaultSession('2945102'));
    saveSessionsToDisk();
  }
}

function saveSessionsToDisk(): void {
  try {
    ensureDataDir();
    const obj: Record<string, FichaSession> = {};
    for (const [code, sess] of sessions.entries()) {
      obj[code] = sess;
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(obj, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving sessions.json:', err);
  }
}

function getOrCreateSession(code: string): FichaSession {
  const normalized = code.trim().toUpperCase();
  let sess = sessions.get(normalized);
  if (!sess) {
    sess = createDefaultSession(normalized);
    sessions.set(normalized, sess);
    saveSessionsToDisk();
  }
  return sess;
}

function sendJson(ws: WebSocket, payload: ServerWsMessage): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastSession(sessionCode: string): void {
  const sess = sessions.get(sessionCode);
  const sockets = roomSockets.get(sessionCode);
  if (!sess || !sockets) return;
  const payload: ServerWsMessage = { type: 'SESSION_STATE', session: sess };
  const serialized = JSON.stringify(payload);
  for (const meta of sockets) {
    if (meta.ws.readyState === WebSocket.OPEN) {
      meta.ws.send(serialized);
    }
  }
}

function gradeEvaluation(answers: number[]): {
  score: number;
  totalQuestions: number;
  percentage: number;
  competencyBreakdown: Record<CompetencyKey, { correct: number; total: number }>;
} {
  const breakdown: Record<CompetencyKey, { correct: number; total: number }> = {
    identidad: { correct: 0, total: 0 },
    simbolos: { correct: 0, total: 0 },
    derechos_deberes: { correct: 0, total: 0 },
    faltas_proceso: { correct: 0, total: 0 },
    etapa_productiva: { correct: 0, total: 0 },
  };

  let score = 0;
  QUIZ_QUESTIONS.forEach((q, idx) => {
    breakdown[q.competency].total += 1;
    if (answers[idx] === q.correctIndex) {
      score += 1;
      breakdown[q.competency].correct += 1;
    }
  });

  const totalQuestions = QUIZ_QUESTIONS.length;
  const percentage = Math.round((score / totalQuestions) * 100);
  return { score, totalQuestions, percentage, competencyBreakdown: breakdown };
}

function csvEscape(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function startServer(): Promise<void> {
  loadSessionsFromDisk();

  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeSessions: sessions.size });
  });

  app.post('/api/instructor/login', (req, res) => {
    const username = typeof req.body?.username === 'string' ? req.body.username : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!verifyInstructorCredentials(username, password)) {
      res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
      return;
    }

    const cleanUser = username.trim().toLowerCase();
    const token = signInstructorToken(cleanUser);
    res.json({
      ok: true,
      token,
      username: cleanUser,
      instructorName: 'Instructor SENA',
    });
  });

  app.get('/api/instructor/session', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verified = verifyInstructorToken(token);
    if (!verified) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({
      authenticated: true,
      role: verified.role,
      username: verified.username,
    });
  });

  app.get('/api/sessions', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!verifyInstructorToken(token)) {
      res.status(401).json({ error: 'Se requiere autenticación de instructor.' });
      return;
    }
    res.json({ sessions: Array.from(sessions.values()) });
  });

  app.get('/api/sessions/:code', (req, res) => {
    const code = String(req.params.code || '2945102').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!code) {
      res.status(400).json({ error: 'Código de ficha inválido.' });
      return;
    }
    const sess = getOrCreateSession(code);
    res.json({ session: sess });
  });

  app.post('/api/sessions', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!verifyInstructorToken(token)) {
      res.status(401).json({ error: 'Se requiere autenticación de instructor.' });
      return;
    }

    const rawCode = String(req.body?.code || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 32);
    const code = rawCode || String(Math.floor(1000000 + Math.random() * 8999999));
    if (code.length < 2) {
      res.status(400).json({ error: 'El número de ficha debe tener al menos 2 caracteres.' });
      return;
    }
    const programName = String(req.body?.programName || 'Programa de Formación SENA')
      .trim()
      .slice(0, 160);
    const centerName = String(req.body?.centerName || 'Centro de Formación SENA')
      .trim()
      .slice(0, 160);
    const instructorName = String(req.body?.instructorName || 'Instructor SENA')
      .trim()
      .slice(0, 120);

    if (sessions.has(code)) {
      const existing = sessions.get(code)!;
      existing.programName = programName;
      existing.centerName = centerName;
      existing.instructorName = instructorName;
      saveSessionsToDisk();
      broadcastSession(code);
      res.json({ session: existing });
      return;
    }

    const created = createDefaultSession(code, programName, centerName, instructorName);
    sessions.set(code, created);
    saveSessionsToDisk();
    res.status(201).json({ session: created });
  });

  app.get('/api/sessions/:code/export', (req, res) => {
    const code = String(req.params.code || '2945102').trim().toUpperCase();
    const sess = sessions.get(code);
    if (!sess) {
      res.status(404).json({ error: 'Ficha no encontrada' });
      return;
    }

    const header = [
      'Ficha',
      'Programa',
      'Nombre Aprendiz',
      'Documento',
      'Puntaje',
      'Total Preguntas',
      'Porcentaje (%)',
      'Identidad y FPI',
      'Simbolos y Valores',
      'Derechos y Deberes',
      'Faltas y Debido Proceso',
      'Etapa Productiva',
      'Duracion (s)',
      'Fecha Envio',
    ];

    const rows = sess.evaluations.map((ev) => [
      sess.code,
      sess.programName,
      ev.name,
      ev.documentId || 'N/A',
      ev.score,
      ev.totalQuestions,
      ev.percentage,
      `${ev.competencyBreakdown.identidad.correct}/${ev.competencyBreakdown.identidad.total}`,
      `${ev.competencyBreakdown.simbolos.correct}/${ev.competencyBreakdown.simbolos.total}`,
      `${ev.competencyBreakdown.derechos_deberes.correct}/${ev.competencyBreakdown.derechos_deberes.total}`,
      `${ev.competencyBreakdown.faltas_proceso.correct}/${ev.competencyBreakdown.faltas_proceso.total}`,
      `${ev.competencyBreakdown.etapa_productiva.correct}/${ev.competencyBreakdown.etapa_productiva.total}`,
      ev.durationSec,
      ev.submittedAt,
    ]);

    const csv =
      '\uFEFF' +
      [header.map(csvEscape).join(','), ...rows.map((r) => r.map(csvEscape).join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="induccion_sena_ficha_${sess.code}.csv"`
    );
    res.send(csv);
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    const meta: SocketMeta = { ws, sessionCode: null, participantId: null };

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as ClientWsMessage;
        const code = msg.sessionCode?.trim().toUpperCase();
        if (!code) return;

        const sess = getOrCreateSession(code);

        if (msg.type === 'JOIN_SESSION') {
          if (meta.sessionCode && meta.sessionCode !== code) {
            roomSockets.get(meta.sessionCode)?.delete(meta);
          }
          meta.sessionCode = code;
          meta.participantId = msg.participantId;
          if (!roomSockets.has(code)) {
            roomSockets.set(code, new Set());
          }
          roomSockets.get(code)!.add(meta);

          const existing = sess.participants[msg.participantId];
          sess.participants[msg.participantId] = {
            participantId: msg.participantId,
            name: msg.name.trim() || 'Participante SENA',
            documentId: msg.documentId.trim(),
            role: msg.role,
            connectedAt: existing?.connectedAt || new Date().toISOString(),
            online: true,
            completedSimulatorIds: existing?.completedSimulatorIds || [],
          };
          saveSessionsToDisk();
          broadcastSession(code);
          return;
        }

        if (msg.type === 'INSTRUCTOR_SET_DILEMMA') {
          sess.activeDilemmaId = msg.dilemmaId;
          sess.criterionRevealed = false;
          saveSessionsToDisk();
          broadcastSession(code);
          return;
        }

        if (msg.type === 'INSTRUCTOR_REVEAL_CRITERION') {
          sess.criterionRevealed = msg.revealed;
          saveSessionsToDisk();
          broadcastSession(code);
          return;
        }

        if (msg.type === 'INSTRUCTOR_RESET_DILEMMA') {
          sess.votesByDilemma[msg.dilemmaId] = {};
          sess.criterionRevealed = false;
          saveSessionsToDisk();
          broadcastSession(code);
          return;
        }

        if (msg.type === 'INSTRUCTOR_SET_PULSE') {
          sess.pulseActive = msg.active;
          if (msg.prompt.trim()) {
            sess.pulsePrompt = msg.prompt.trim();
          }
          saveSessionsToDisk();
          broadcastSession(code);
          return;
        }

        if (msg.type === 'INSTRUCTOR_TOGGLE_EVAL') {
          sess.evaluationOpen = msg.open;
          saveSessionsToDisk();
          broadcastSession(code);
          return;
        }

        if (msg.type === 'APPRENTICE_VOTE') {
          if (!sess.votesByDilemma[msg.dilemmaId]) {
            sess.votesByDilemma[msg.dilemmaId] = {};
          }
          sess.votesByDilemma[msg.dilemmaId][msg.participantId] = {
            participantId: msg.participantId,
            name: msg.name,
            optionIndex: msg.optionIndex,
            votedAt: new Date().toISOString(),
          };
          saveSessionsToDisk();
          broadcastSession(code);
          return;
        }

        if (msg.type === 'APPRENTICE_REFLECTION') {
          const cleanText = msg.text.trim().slice(0, 240);
          if (!cleanText) return;
          const exists = sess.reflections.some(
            (r) =>
              r.participantId === msg.participantId &&
              r.text === cleanText &&
              Date.now() - new Date(r.createdAt).getTime() < 5000
          );
          if (exists) return;
          sess.reflections.unshift({
            id: `ref-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            participantId: msg.participantId,
            name: msg.name,
            axis: msg.axis || 'Compromiso SENA',
            text: cleanText,
            createdAt: new Date().toISOString(),
          });
          if (sess.reflections.length > 60) {
            sess.reflections = sess.reflections.slice(0, 60);
          }
          saveSessionsToDisk();
          broadcastSession(code);
          return;
        }

        if (msg.type === 'APPRENTICE_SIMULATOR_PROGRESS') {
          const participant = sess.participants[msg.participantId];
          if (participant) {
            participant.completedSimulatorIds = Array.from(new Set(msg.completedCaseIds));
            saveSessionsToDisk();
            broadcastSession(code);
          }
          return;
        }

        if (msg.type === 'APPRENTICE_SUBMIT_EVAL') {
          const graded = gradeEvaluation(msg.answers);
          const attempt: FichaSession['evaluations'][number] = {
            id: `eval-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            participantId: msg.participantId,
            name: msg.name.trim() || 'Aprendiz SENA',
            documentId: msg.documentId.trim(),
            answers: msg.answers,
            score: graded.score,
            totalQuestions: graded.totalQuestions,
            percentage: graded.percentage,
            competencyBreakdown: graded.competencyBreakdown,
            durationSec: Math.max(1, Math.round(msg.durationSec)),
            submittedAt: new Date().toISOString(),
          };

          // Replace previous attempt by same participantId if retaken, or append
          const existingIdx = sess.evaluations.findIndex(
            (e) => e.participantId === msg.participantId
          );
          if (existingIdx >= 0) {
            sess.evaluations[existingIdx] = attempt;
          } else {
            sess.evaluations.unshift(attempt);
          }

          saveSessionsToDisk();
          sendJson(ws, { type: 'EVAL_SUBMITTED', attempt });
          broadcastSession(code);
          return;
        }
      } catch (err) {
        console.error('WebSocket message error:', err);
        sendJson(ws, { type: 'ERROR', message: 'No se pudo procesar el evento en tiempo real.' });
      }
    });

    ws.on('close', () => {
      if (meta.sessionCode) {
        roomSockets.get(meta.sessionCode)?.delete(meta);
        const sess = sessions.get(meta.sessionCode);
        if (sess && meta.participantId && sess.participants[meta.participantId]) {
          // Only mark offline if no other active socket has same participantId
          const sockets = roomSockets.get(meta.sessionCode);
          const stillConnected =
            sockets &&
            Array.from(sockets).some((s) => s.participantId === meta.participantId);
          if (!stillConnected) {
            sess.participants[meta.participantId].online = false;
            broadcastSession(meta.sessionCode);
          }
        }
      }
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Inducción SENA server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
