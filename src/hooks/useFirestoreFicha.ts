import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { LIVE_DILEMMAS } from '../data/senaContent.ts';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase.ts';
import type {
  ApprenticeCheckin,
  AprendizRecord,
  EvaluationAttempt,
  FichaRecord,
  LeaderboardEntry,
  LiveReflection,
  LiveVoteRecord,
  RegistroEntradaRecord,
  UserRole,
} from '../types/session.ts';
import { calculateGamifiedResult } from '../utils/gamification.ts';
import {
  DEFAULT_HIMNO_VIDEO_URL,
  DEFAULT_INSTITUTIONAL_VIDEO_URL,
  parseYouTubeUrl,
} from '../utils/youtube.ts';

export type ConnectionState = 'connecting' | 'connected' | 'not_found';

export interface UserProfile {
  participantId: string;
  name: string;
  documentId: string;
  role: UserRole;
  sessionCode: string;
  checkedInFicha: string | null;
}

const PROFILE_KEY = 'sena_induccion_cloud_profile_v2';
const EVAL_RESULT_KEY = 'sena_induccion_last_eval_v2';
const SIM_PROGRESS_PREFIX = 'sena_induccion_sim_v2_';

function loadSimulatorProgress(fichaCode: string): string[] {
  try {
    const raw = localStorage.getItem(`${SIM_PROGRESS_PREFIX}${fichaCode}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string').slice(0, 20) : [];
  } catch {
    return [];
  }
}

function saveSimulatorProgress(fichaCode: string, ids: string[]): void {
  try {
    localStorage.setItem(
      `${SIM_PROGRESS_PREFIX}${fichaCode}`,
      JSON.stringify(Array.from(new Set(ids)).slice(0, 20))
    );
  } catch {
    // ignore
  }
}

function syncUrlFichaCode(code: string): void {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('ficha', code);
    window.history.replaceState(null, '', url.toString());
  } catch {
    // ignore
  }
}

function getUrlFichaCode(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const f = params.get('ficha');
    if (f && f.trim()) {
      return f.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    }
  } catch {
    // ignore
  }
  return null;
}

function loadProfile(): UserProfile {
  const urlCode = getUrlFichaCode();
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserProfile>;
      if (parsed.participantId) {
        return {
          participantId: parsed.participantId,
          name: parsed.name || '',
          documentId: parsed.documentId || '',
          role: urlCode ? 'aprendiz' : parsed.role === 'instructor' ? 'instructor' : 'aprendiz',
          sessionCode: urlCode || parsed.sessionCode || '2945102',
          checkedInFicha: parsed.checkedInFicha || null,
        };
      }
    }
  } catch {
    // ignore
  }

  return {
    participantId: `apr_${Math.random().toString(36).slice(2, 10)}`,
    name: '',
    documentId: '',
    role: urlCode ? 'aprendiz' : 'instructor',
    sessionCode: urlCode || '2945102',
    checkedInFicha: null,
  };
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function useFirestoreFicha() {
  const [profile, setProfile] = useState<UserProfile>(loadProfile);
  const [enteredRole, setEnteredRole] = useState<UserRole | null>(null);
  const [instructorToken, setInstructorToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [ficha, setFicha] = useState<FichaRecord | null>(null);
  const [fichaStatus, setFichaStatus] = useState<ConnectionState>('connecting');
  const [instructorFichas, setInstructorFichas] = useState<FichaRecord[]>([]);
  const [serverFichas, setServerFichas] = useState<FichaRecord[]>([]);

  const [checkins, setCheckins] = useState<ApprenticeCheckin[]>([]);
  const [aprendices, setAprendices] = useState<AprendizRecord[]>([]);
  const [registrosEntrada, setRegistrosEntrada] = useState<RegistroEntradaRecord[]>([]);
  const [evaluations, setEvaluations] = useState<EvaluationAttempt[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [votes, setVotes] = useState<LiveVoteRecord[]>([]);
  const [reflections, setReflections] = useState<LiveReflection[]>([]);

  const [localSimulatorIds, setLocalSimulatorIds] = useState<string[]>(() =>
    loadSimulatorProgress(profile.sessionCode)
  );
  const [lastEvalResult, setLastEvalResult] = useState<EvaluationAttempt | null>(() => {
    try {
      const raw = localStorage.getItem(EVAL_RESULT_KEY);
      return raw ? (JSON.parse(raw) as EvaluationAttempt) : null;
    } catch {
      return null;
    }
  });
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    setLocalSimulatorIds(loadSimulatorProgress(profile.sessionCode));
  }, [profile.sessionCode]);

  useEffect(() => {
    saveSimulatorProgress(profile.sessionCode, localSimulatorIds);
  }, [profile.sessionCode, localSimulatorIds]);

  useEffect(() => {
    try {
      if (lastEvalResult) {
        localStorage.setItem(EVAL_RESULT_KEY, JSON.stringify(lastEvalResult));
      } else {
        localStorage.removeItem(EVAL_RESULT_KEY);
      }
    } catch {
      // ignore
    }
  }, [lastEvalResult]);

  // 1. Auth state listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Load server-managed Fichas when authenticated with instructor credentials token
  useEffect(() => {
    if (!instructorToken) {
      setServerFichas([]);
      return;
    }
    let cancelled = false;
    fetch('/api/sessions', {
      headers: { Authorization: `Bearer ${instructorToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.sessions)) return;
        const mapped: FichaRecord[] = data.sessions.map(
          (s: {
            code?: string;
            programName?: string;
            centerName?: string;
            instructorName?: string;
            activeDilemmaId?: string;
            criterionRevealed?: boolean;
            pulsePrompt?: string;
            evaluationOpen?: boolean;
            createdAt?: string;
          }) => ({
            code: String(s.code || ''),
            programName: String(s.programName || 'Formación Profesional Integral'),
            centerName: String(s.centerName || 'Centro de Formación SENA'),
            instructorUid: 'local_instructor',
            instructorName: String(s.instructorName || 'Instructor SENA'),
            status: 'active',
            activeDilemmaId: String(s.activeDilemmaId || LIVE_DILEMMAS[0].id),
            criterionRevealed: Boolean(s.criterionRevealed),
            pulsePrompt: String(s.pulsePrompt || ''),
            evaluationOpen: s.evaluationOpen !== false,
            himnoVideoUrl: DEFAULT_HIMNO_VIDEO_URL,
            institutionalVideoUrl: DEFAULT_INSTITUTIONAL_VIDEO_URL,
            createdAt: String(s.createdAt || new Date().toISOString()),
            updatedAt: String(s.createdAt || new Date().toISOString()),
          })
        );
        setServerFichas(mapped);
      })
      .catch(() => {
        // ignore network error in local mode
      });
    return () => {
      cancelled = true;
    };
  }, [instructorToken]);

  // 2. Listen to all Fichas owned by the signed-in Instructor
  useEffect(() => {
    if (!authReady || !authUser || !authUser.emailVerified) {
      setInstructorFichas([]);
      return;
    }

    const q = query(
      collection(db, 'fichas'),
      where('instructorUid', '==', authUser.uid)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: FichaRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            code: String(data.code || d.id),
            programName: String(data.programName || ''),
            centerName: String(data.centerName || ''),
            instructorUid: String(data.instructorUid || ''),
            instructorName: String(data.instructorName || ''),
            status: data.status === 'archived' ? 'archived' : 'active',
            activeDilemmaId: String(data.activeDilemmaId || LIVE_DILEMMAS[0].id),
            criterionRevealed: Boolean(data.criterionRevealed),
            pulsePrompt: String(data.pulsePrompt || ''),
            evaluationOpen: data.evaluationOpen !== false,
            himnoVideoUrl: String(data.himnoVideoUrl || DEFAULT_HIMNO_VIDEO_URL),
            institutionalVideoUrl: String(
              data.institutionalVideoUrl || DEFAULT_INSTITUTIONAL_VIDEO_URL
            ),
            createdAt: toIsoString(data.createdAt),
            updatedAt: toIsoString(data.updatedAt),
          };
        });
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setInstructorFichas(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'fichas');
      }
    );

    return () => unsub();
  }, [authReady, authUser]);

  // 3. Listen to active Ficha document
  useEffect(() => {
    const code = profile.sessionCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (code.length < 2 || code.length > 128) {
      setFicha(null);
      setFichaStatus('not_found');
      return;
    }

    setFichaStatus('connecting');
    const fichaRef = doc(db, 'fichas', code);

    const unsub = onSnapshot(
      fichaRef,
      (snap) => {
        if (!snap.exists()) {
          setFicha(null);
          setFichaStatus('not_found');
          return;
        }
        const data = snap.data();
        setFicha({
          code: String(data.code || snap.id),
          programName: String(data.programName || ''),
          centerName: String(data.centerName || ''),
          instructorUid: String(data.instructorUid || ''),
          instructorName: String(data.instructorName || ''),
          status: data.status === 'archived' ? 'archived' : 'active',
          activeDilemmaId: String(data.activeDilemmaId || LIVE_DILEMMAS[0].id),
          criterionRevealed: Boolean(data.criterionRevealed),
          pulsePrompt: String(
            data.pulsePrompt ||
              '¿Cuál es tu compromiso principal como aprendiz SENA al iniciar esta formación?'
          ),
          evaluationOpen: data.evaluationOpen !== false,
          himnoVideoUrl: String(data.himnoVideoUrl || DEFAULT_HIMNO_VIDEO_URL),
          institutionalVideoUrl: String(
            data.institutionalVideoUrl || DEFAULT_INSTITUTIONAL_VIDEO_URL
          ),
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        });
        setFichaStatus('connected');
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `fichas/${code}`);
      }
    );

    return () => unsub();
  }, [profile.sessionCode]);

  // 4. Listen to public Ficha subcollections (leaderboard, votes, reflections)
  useEffect(() => {
    if (!ficha) {
      setLeaderboard([]);
      setVotes([]);
      setReflections([]);
      return;
    }

    const code = ficha.code;

    const lbQuery = query(
      collection(db, 'fichas', code, 'leaderboard'),
      where('fichaCode', '==', code)
    );
    const unsubLb = onSnapshot(
      lbQuery,
      (snap) => {
        const rows: LeaderboardEntry[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            participantId: String(data.participantId || d.id),
            fichaCode: String(data.fichaCode || code),
            instructorUid: String(data.instructorUid || ''),
            displayName: String(data.displayName || 'Aprendiz'),
            totalPoints: Number(data.totalPoints || 0),
            percentage: Number(data.percentage || 0),
            score: Number(data.score || 0),
            maxStreak: Number(data.maxStreak || 0),
            badges: Array.isArray(data.badges) ? data.badges : [],
            durationSec: Number(data.durationSec || 0),
            submittedAt: toIsoString(data.submittedAt),
          };
        });
        rows.sort((a, b) => b.totalPoints - a.totalPoints || a.durationSec - b.durationSec);
        setLeaderboard(rows);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `fichas/${code}/leaderboard`);
      }
    );

    const votesQuery = query(
      collection(db, 'fichas', code, 'votes'),
      where('fichaCode', '==', code)
    );
    const unsubVotes = onSnapshot(
      votesQuery,
      (snap) => {
        const list: LiveVoteRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            participantId: String(data.participantId || ''),
            fichaCode: String(data.fichaCode || code),
            dilemmaId: String(data.dilemmaId || ''),
            displayName: String(data.displayName || 'Aprendiz'),
            optionIndex: Number(data.optionIndex || 0),
            votedAt: toIsoString(data.votedAt),
          };
        });
        setVotes(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `fichas/${code}/votes`);
      }
    );

    const refQuery = query(
      collection(db, 'fichas', code, 'reflections'),
      where('fichaCode', '==', code)
    );
    const unsubRef = onSnapshot(
      refQuery,
      (snap) => {
        const list: LiveReflection[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            participantId: String(data.participantId || ''),
            fichaCode: String(data.fichaCode || code),
            displayName: String(data.displayName || 'Aprendiz'),
            axis: String(data.axis || 'Compromiso SENA'),
            text: String(data.text || ''),
            createdAt: toIsoString(data.createdAt),
          };
        });
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setReflections(list.slice(0, 60));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `fichas/${code}/reflections`);
      }
    );

    return () => {
      unsubLb();
      unsubVotes();
      unsubRef();
    };
  }, [ficha]);

  // 5. Listen to PII-protected subcollections (checkins, evaluations) ONLY when authenticated owner/admin
  const isOwnerInstructor = Boolean(
    authReady &&
      authUser &&
      authUser.emailVerified &&
      ficha &&
      (ficha.instructorUid === authUser.uid || authUser.email === 'jodiazsanchez69@gmail.com')
  );

  useEffect(() => {
    if (!ficha || !isOwnerInstructor || !authUser) {
      setCheckins([]);
      setAprendices([]);
      setRegistrosEntrada([]);
      setEvaluations([]);
      return;
    }

    const code = ficha.code;
    const isBootstrappedAdmin =
      Boolean(authUser.emailVerified) && authUser.email === 'jodiazsanchez69@gmail.com';

    const checkinsQuery = isBootstrappedAdmin
      ? query(collection(db, 'fichas', code, 'checkins'))
      : query(
          collection(db, 'fichas', code, 'checkins'),
          where('instructorUid', '==', authUser.uid)
        );

    const unsubCheckins = onSnapshot(
      checkinsQuery,
      (snap) => {
        const list: ApprenticeCheckin[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            participantId: String(data.participantId || d.id),
            fichaCode: String(data.fichaCode || code),
            instructorUid: String(data.instructorUid || ''),
            name: String(data.name || ''),
            documentId: String(data.documentId || ''),
            completedSimulatorIds: Array.isArray(data.completedSimulatorIds)
              ? data.completedSimulatorIds
              : [],
            enteredAt: toIsoString(data.enteredAt),
            lastActiveAt: toIsoString(data.lastActiveAt),
          };
        });
        list.sort((a, b) => b.enteredAt.localeCompare(a.enteredAt));
        setCheckins(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `fichas/${code}/checkins`);
      }
    );

    const aprendicesQuery = isBootstrappedAdmin
      ? query(collection(db, 'fichas', code, 'aprendices'))
      : query(
          collection(db, 'fichas', code, 'aprendices'),
          where('instructorUid', '==', authUser.uid)
        );

    const unsubAprendices = onSnapshot(
      aprendicesQuery,
      (snap) => {
        const list: AprendizRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            aprendizId: String(data.aprendizId || d.id),
            fichaId: String(data.fichaId || code),
            instructorUid: String(data.instructorUid || ''),
            nombre: String(data.nombre || ''),
            documento: String(data.documento || ''),
            completedSimulatorIds: Array.isArray(data.completedSimulatorIds)
              ? data.completedSimulatorIds
              : [],
            createdAt: toIsoString(data.createdAt),
            lastAccessAt: toIsoString(data.lastAccessAt),
          };
        });
        list.sort((a, b) => b.lastAccessAt.localeCompare(a.lastAccessAt));
        setAprendices(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `fichas/${code}/aprendices`);
      }
    );

    const registrosQuery = isBootstrappedAdmin
      ? query(collection(db, 'fichas', code, 'registrosEntrada'))
      : query(
          collection(db, 'fichas', code, 'registrosEntrada'),
          where('instructorUid', '==', authUser.uid)
        );

    const unsubRegistros = onSnapshot(
      registrosQuery,
      (snap) => {
        const list: RegistroEntradaRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            registroId: String(data.registroId || d.id),
            aprendizId: String(data.aprendizId || ''),
            fichaId: String(data.fichaId || code),
            instructorUid: String(data.instructorUid || ''),
            nombre: String(data.nombre || ''),
            documento: String(data.documento || ''),
            origin:
              data.origin === 'evaluacion' || data.origin === 'enlace_ficha'
                ? data.origin
                : 'modal',
            enteredAt: toIsoString(data.enteredAt),
          };
        });
        list.sort((a, b) => b.enteredAt.localeCompare(a.enteredAt));
        setRegistrosEntrada(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `fichas/${code}/registrosEntrada`);
      }
    );

    const evalsQuery = isBootstrappedAdmin
      ? query(collection(db, 'fichas', code, 'evaluations'))
      : query(
          collection(db, 'fichas', code, 'evaluations'),
          where('instructorUid', '==', authUser.uid)
        );

    const unsubEvals = onSnapshot(
      evalsQuery,
      (snap) => {
        const list: EvaluationAttempt[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            attemptId: String(data.attemptId || d.id),
            participantId: String(data.participantId || ''),
            fichaCode: String(data.fichaCode || code),
            instructorUid: String(data.instructorUid || ''),
            name: String(data.name || ''),
            documentId: String(data.documentId || ''),
            answers: Array.isArray(data.answers) ? data.answers : [],
            score: Number(data.score || 0),
            totalQuestions: Number(data.totalQuestions || 10),
            percentage: Number(data.percentage || 0),
            basePoints: Number(data.basePoints || 0),
            speedBonus: Number(data.speedBonus || 0),
            streakBonus: Number(data.streakBonus || 0),
            totalPoints: Number(data.totalPoints || 0),
            maxStreak: Number(data.maxStreak || 0),
            badges: Array.isArray(data.badges) ? data.badges : [],
            competencyBreakdown: data.competencyBreakdown || {
              identidad: { correct: 0, total: 2 },
              simbolos: { correct: 0, total: 2 },
              derechos_deberes: { correct: 0, total: 2 },
              faltas_proceso: { correct: 0, total: 2 },
              etapa_productiva: { correct: 0, total: 2 },
            },
            durationSec: Number(data.durationSec || 0),
            submittedAt: toIsoString(data.submittedAt),
          };
        });
        list.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
        setEvaluations(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `fichas/${code}/evaluations`);
      }
    );

    return () => {
      unsubCheckins();
      unsubAprendices();
      unsubRegistros();
      unsubEvals();
    };
  }, [ficha, isOwnerInstructor, authUser]);

  // Actions
  const loginInstructorCredentials = useCallback(async (username: string, password: string) => {
    setActionError(null);
    const res = await fetch('/api/instructor/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      token?: string;
      instructorName?: string;
      error?: string;
    };
    if (!res.ok || !data.token) {
      throw new Error(data.error || 'Usuario o contraseña incorrectos.');
    }
    setInstructorToken(data.token);
    setEnteredRole('instructor');
    setProfile((prev) => ({
      ...prev,
      role: 'instructor',
      name: data.instructorName || prev.name || 'Instructor SENA',
    }));
  }, []);

  const signInInstructor = useCallback(async () => {
    setActionError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setEnteredRole('instructor');
      setProfile((prev) => ({
        ...prev,
        role: 'instructor',
        name: prev.name || result.user.displayName || 'Instructor SENA',
      }));
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'No se pudo completar el inicio de sesión con Google.'
      );
    }
  }, []);

  const signOutInstructor = useCallback(async () => {
    setInstructorToken(null);
    if (auth.currentUser) {
      await signOut(auth);
    }
  }, []);

  const exitRoleSession = useCallback(async () => {
    setActionError(null);
    setInstructorToken(null);
    setEnteredRole(null);
    if (auth.currentUser) {
      await signOut(auth);
    }
  }, []);

  const switchFicha = useCallback((code: string, role?: UserRole) => {
    const clean = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!clean) return;
    setActionError(null);
    syncUrlFichaCode(clean);
    setProfile((prev) => ({
      ...prev,
      sessionCode: clean,
      role: role ?? prev.role,
    }));
  }, []);

  const createOrUpdateFicha = useCallback(
    async (payload: {
      code: string;
      programName: string;
      centerName: string;
      instructorName: string;
      himnoVideoUrl?: string;
      institutionalVideoUrl?: string;
    }): Promise<string> => {
      const code = payload.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      if (code.length < 2 || code.length > 32) {
        throw new Error(
          'Ingresa un número de identificación de Ficha válido (entre 2 y 32 caracteres alfanuméricos).'
        );
      }

      if (!auth.currentUser) {
        if (!instructorToken) {
          throw new Error('Debes iniciar sesión como Instructor para crear una Ficha.');
        }

        const res = await fetch('/api/sessions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${instructorToken}`,
          },
          body: JSON.stringify({
            code,
            programName: payload.programName.trim().slice(0, 160),
            centerName: payload.centerName.trim().slice(0, 160),
            instructorName: payload.instructorName.trim().slice(0, 120),
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          session?: {
            code: string;
            programName: string;
            centerName: string;
            instructorName: string;
            createdAt: string;
            activeDilemmaId?: string;
            criterionRevealed?: boolean;
            pulsePrompt?: string;
            evaluationOpen?: boolean;
          };
          error?: string;
        };
        if (!res.ok || !data.session) {
          throw new Error(data.error || 'No fue posible crear la Ficha.');
        }
        const s = data.session;
        const nextRecord: FichaRecord = {
          code: s.code,
          programName: s.programName,
          centerName: s.centerName,
          instructorUid: 'local_instructor',
          instructorName: s.instructorName,
          status: 'active',
          activeDilemmaId: s.activeDilemmaId || LIVE_DILEMMAS[0].id,
          criterionRevealed: Boolean(s.criterionRevealed),
          pulsePrompt:
            s.pulsePrompt ||
            '¿Cuál es tu compromiso principal como aprendiz SENA al iniciar esta formación?',
          evaluationOpen: s.evaluationOpen !== false,
          himnoVideoUrl: (payload.himnoVideoUrl?.trim() || DEFAULT_HIMNO_VIDEO_URL).slice(0, 300),
          institutionalVideoUrl: (
            payload.institutionalVideoUrl?.trim() || DEFAULT_INSTITUTIONAL_VIDEO_URL
          ).slice(0, 300),
          createdAt: s.createdAt,
          updatedAt: new Date().toISOString(),
        };
        setServerFichas((prev) => [nextRecord, ...prev.filter((item) => item.code !== code)]);
        syncUrlFichaCode(code);
        setProfile((prev) => ({
          ...prev,
          sessionCode: code,
          role: 'instructor',
          name: payload.instructorName.trim(),
        }));
        return code;
      }

      const fichaRef = doc(db, 'fichas', code);

      try {
        const existingSnap = await getDoc(fichaRef);
        if (existingSnap.exists()) {
          const ownerUid = String(existingSnap.data().instructorUid || '');
          if (
            ownerUid !== auth.currentUser.uid &&
            auth.currentUser.email !== 'jodiazsanchez69@gmail.com'
          ) {
            throw new Error(
              `La Ficha ${code} ya está registrada por otro instructor. Usa otro número de identificación.`
            );
          }
          await updateDoc(fichaRef, {
            programName: payload.programName.trim().slice(0, 160),
            centerName: payload.centerName.trim().slice(0, 160),
            instructorName: payload.instructorName.trim().slice(0, 120),
            himnoVideoUrl: (
              payload.himnoVideoUrl?.trim() ||
              existingSnap.data().himnoVideoUrl ||
              DEFAULT_HIMNO_VIDEO_URL
            ).slice(0, 300),
            institutionalVideoUrl: (
              payload.institutionalVideoUrl?.trim() ||
              existingSnap.data().institutionalVideoUrl ||
              DEFAULT_INSTITUTIONAL_VIDEO_URL
            ).slice(0, 300),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(fichaRef, {
            code,
            programName: payload.programName.trim().slice(0, 160),
            centerName: payload.centerName.trim().slice(0, 160),
            instructorUid: auth.currentUser.uid,
            instructorName: payload.instructorName.trim().slice(0, 120),
            status: 'active',
            activeDilemmaId: LIVE_DILEMMAS[0].id,
            criterionRevealed: false,
            pulsePrompt:
              '¿Cuál es tu compromiso principal como aprendiz SENA al iniciar esta formación?',
            evaluationOpen: true,
            himnoVideoUrl: (payload.himnoVideoUrl?.trim() || DEFAULT_HIMNO_VIDEO_URL).slice(0, 300),
            institutionalVideoUrl: (
              payload.institutionalVideoUrl?.trim() || DEFAULT_INSTITUTIONAL_VIDEO_URL
            ).slice(0, 300),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        syncUrlFichaCode(code);
        setProfile((prev) => ({
          ...prev,
          sessionCode: code,
          role: 'instructor',
          name: payload.instructorName.trim(),
        }));
        return code;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `fichas/${code}`);
      }
    },
    [instructorToken]
  );

  const registerApprenticeCheckin = useCallback(
    async (params: {
      fichaCode: string;
      name: string;
      documentId: string;
      origin?: 'modal' | 'evaluacion' | 'enlace_ficha';
    }): Promise<void> => {
      const code = params.fichaCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      const cleanName = params.name.trim().slice(0, 120);
      const cleanDoc = params.documentId.trim().slice(0, 30);
      const docSlug = cleanDoc.replace(/[^a-zA-Z0-9_-]/g, '');

      if (cleanName.length < 2 || docSlug.length < 4) {
        throw new Error(
          'Ingresa tu nombre completo y un número de documento válido (mínimo 4 caracteres alfanuméricos).'
        );
      }

      const fichaRef = doc(db, 'fichas', code);
      const fichaSnap = await getDoc(fichaRef);
      if (!fichaSnap.exists()) {
        throw new Error(
          `La Ficha ${code} aún no ha sido creada en la nube por tu instructor.`
        );
      }

      const instructorUid = String(fichaSnap.data().instructorUid);
      const safeParticipantId = `${code}_${docSlug}`.slice(0, 120);
      const checkinRef = doc(db, 'fichas', code, 'checkins', safeParticipantId);
      const aprendizRef = doc(db, 'fichas', code, 'aprendices', safeParticipantId);
      const registroId = `reg_${safeParticipantId}_${Date.now()}`.slice(0, 120);
      const registroRef = doc(db, 'fichas', code, 'registrosEntrada', registroId);
      const savedSimIds = loadSimulatorProgress(code);
      const entryOrigin = params.origin || 'modal';

      // 1. Persist/update Aprendiz entity (linked via fichaId)
      try {
        await setDoc(aprendizRef, {
          aprendizId: safeParticipantId,
          fichaId: code,
          instructorUid,
          nombre: cleanName,
          documento: cleanDoc,
          completedSimulatorIds: savedSimIds,
          createdAt: serverTimestamp(),
          lastAccessAt: serverTimestamp(),
        });
      } catch {
        try {
          await updateDoc(aprendizRef, {
            nombre: cleanName,
            completedSimulatorIds: savedSimIds,
            lastAccessAt: serverTimestamp(),
          });
        } catch (updateErr) {
          handleFirestoreError(
            updateErr,
            OperationType.WRITE,
            `fichas/${code}/aprendices/${safeParticipantId}`
          );
        }
      }

      // 2. Persist/update consolidated Checkin document
      try {
        await setDoc(checkinRef, {
          participantId: safeParticipantId,
          fichaCode: code,
          instructorUid,
          name: cleanName,
          documentId: cleanDoc,
          completedSimulatorIds: savedSimIds,
          enteredAt: serverTimestamp(),
          lastActiveAt: serverTimestamp(),
        });
      } catch {
        try {
          await updateDoc(checkinRef, {
            name: cleanName,
            completedSimulatorIds: savedSimIds,
            lastActiveAt: serverTimestamp(),
          });
        } catch (updateErr) {
          handleFirestoreError(
            updateErr,
            OperationType.WRITE,
            `fichas/${code}/checkins/${safeParticipantId}`
          );
        }
      }

      // 3. Append chronological Registro de Entrada event linked to fichaId + aprendizId
      try {
        await setDoc(registroRef, {
          registroId,
          aprendizId: safeParticipantId,
          fichaId: code,
          instructorUid,
          nombre: cleanName,
          documento: cleanDoc,
          origin: entryOrigin,
          enteredAt: serverTimestamp(),
        });
      } catch (regErr) {
        handleFirestoreError(
          regErr,
          OperationType.CREATE,
          `fichas/${code}/registrosEntrada/${registroId}`
        );
      }

      syncUrlFichaCode(code);
      setLastEvalResult((prev) =>
        prev && prev.participantId === safeParticipantId && prev.fichaCode === code ? prev : null
      );
      setEnteredRole('aprendiz');
      setProfile({
        participantId: safeParticipantId,
        name: cleanName,
        documentId: cleanDoc,
        role: 'aprendiz',
        sessionCode: code,
        checkedInFicha: code,
      });
    },
    []
  );

  const enterAsApprentice = useCallback(
    async (params: { fichaCode: string; name: string; documentId: string }): Promise<void> => {
      const code = params.fichaCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      const cleanName = params.name.trim().slice(0, 120);
      const cleanDoc = params.documentId.trim().slice(0, 30);
      const docSlug = cleanDoc.replace(/[^a-zA-Z0-9_-]/g, '');

      if (code.length < 2 || code.length > 32) {
        throw new Error('Ingresa un número de Ficha válido (mínimo 2 caracteres).');
      }
      if (cleanName.length < 2 || docSlug.length < 4) {
        throw new Error(
          'Ingresa tu nombre completo y un número de documento válido (mínimo 4 caracteres).'
        );
      }

      const fichaRef = doc(db, 'fichas', code);
      try {
        const fichaSnap = await getDoc(fichaRef);
        if (fichaSnap.exists()) {
          await registerApprenticeCheckin({
            fichaCode: code,
            name: cleanName,
            documentId: cleanDoc,
            origin: 'modal',
          });
          return;
        }
      } catch {
        // Fallback to local/session entry if Firestore ficha does not exist yet
      }

      const safeParticipantId = `${code}_${docSlug}`.slice(0, 120);
      syncUrlFichaCode(code);
      setEnteredRole('aprendiz');
      setProfile({
        participantId: safeParticipantId,
        name: cleanName,
        documentId: cleanDoc,
        role: 'aprendiz',
        sessionCode: code,
        checkedInFicha: null,
      });
    },
    [registerApprenticeCheckin]
  );

  const reportSimulatorCase = useCallback(
    async (caseId: string) => {
      const nextIds = Array.from(new Set([...localSimulatorIds, caseId])).slice(0, 20);
      setLocalSimulatorIds(nextIds);

      if (ficha && profile.checkedInFicha === ficha.code && profile.role === 'aprendiz') {
        const checkinRef = doc(
          db,
          'fichas',
          ficha.code,
          'checkins',
          profile.participantId
        );
        const aprendizRef = doc(
          db,
          'fichas',
          ficha.code,
          'aprendices',
          profile.participantId
        );
        try {
          await Promise.all([
            updateDoc(checkinRef, {
              name: profile.name || 'Aprendiz SENA',
              completedSimulatorIds: nextIds,
              lastActiveAt: serverTimestamp(),
            }),
            updateDoc(aprendizRef, {
              nombre: profile.name || 'Aprendiz SENA',
              completedSimulatorIds: nextIds,
              lastAccessAt: serverTimestamp(),
            }),
          ]);
        } catch {
          // non-blocking progress update
        }
      }
    },
    [localSimulatorIds, ficha, profile]
  );

  const setActiveDilemma = useCallback(
    async (dilemmaId: string) => {
      if (!ficha) return;
      try {
        await updateDoc(doc(db, 'fichas', ficha.code), {
          activeDilemmaId: dilemmaId,
          criterionRevealed: false,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `fichas/${ficha.code}`);
      }
    },
    [ficha]
  );

  const revealCriterion = useCallback(
    async (revealed: boolean) => {
      if (!ficha) return;
      try {
        await updateDoc(doc(db, 'fichas', ficha.code), {
          criterionRevealed: revealed,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `fichas/${ficha.code}`);
      }
    },
    [ficha]
  );

  const resetDilemmaVotes = useCallback(
    async (dilemmaId: string) => {
      if (!ficha) return;
      try {
        const q = query(
          collection(db, 'fichas', ficha.code, 'votes'),
          where('fichaCode', '==', ficha.code),
          where('dilemmaId', '==', dilemmaId)
        );
        const snap = await getDocs(q);
        await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
        await updateDoc(doc(db, 'fichas', ficha.code), {
          criterionRevealed: false,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `fichas/${ficha.code}/votes`);
      }
    },
    [ficha]
  );

  const setPulsePrompt = useCallback(
    async (promptText: string) => {
      const cleanPrompt = promptText.trim().slice(0, 240);
      if (!ficha || cleanPrompt.length < 3) return;
      try {
        await updateDoc(doc(db, 'fichas', ficha.code), {
          pulsePrompt: cleanPrompt,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `fichas/${ficha.code}`);
      }
    },
    [ficha]
  );

  const toggleEvaluationOpen = useCallback(
    async (open: boolean) => {
      if (!ficha) return;
      try {
        await updateDoc(doc(db, 'fichas', ficha.code), {
          evaluationOpen: open,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `fichas/${ficha.code}`);
      }
    },
    [ficha]
  );

  const updateFichaVideos = useCallback(
    async (himnoVideoUrl: string, institutionalVideoUrl: string) => {
      if (!ficha) return;
      const cleanHimno = parseYouTubeUrl(himnoVideoUrl).watchUrl || himnoVideoUrl.trim();
      const cleanInst =
        parseYouTubeUrl(institutionalVideoUrl).watchUrl || institutionalVideoUrl.trim();
      try {
        await updateDoc(doc(db, 'fichas', ficha.code), {
          himnoVideoUrl: cleanHimno.slice(0, 300),
          institutionalVideoUrl: cleanInst.slice(0, 300),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `fichas/${ficha.code}`);
      }
    },
    [ficha]
  );

  const toggleFichaStatus = useCallback(
    async (code: string, nextStatus: 'active' | 'archived') => {
      try {
        await updateDoc(doc(db, 'fichas', code), {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `fichas/${code}`);
      }
    },
    []
  );

  const castVote = useCallback(
    async (dilemmaId: string, optionIndex: number) => {
      if (!ficha) return;
      const voteId = `${dilemmaId}_${profile.participantId}`.slice(0, 120);
      const voteRef = doc(db, 'fichas', ficha.code, 'votes', voteId);
      try {
        await setDoc(voteRef, {
          participantId: profile.participantId,
          fichaCode: ficha.code,
          dilemmaId,
          displayName: (profile.name || 'Aprendiz SENA').slice(0, 120),
          optionIndex,
          votedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `fichas/${ficha.code}/votes/${voteId}`);
      }
    },
    [ficha, profile]
  );

  const submitReflection = useCallback(
    async (axis: string, text: string) => {
      const cleanText = text.trim().slice(0, 240);
      if (!ficha || cleanText.length < 2) return;
      const reflectionId = `ref_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const refDoc = doc(db, 'fichas', ficha.code, 'reflections', reflectionId);
      const rawDisplayName = (profile.name || 'Aprendiz SENA').trim().slice(0, 120);
      const safeDisplayName = rawDisplayName.length >= 2 ? rawDisplayName : 'Aprendiz SENA';
      try {
        await setDoc(refDoc, {
          participantId: profile.participantId,
          fichaCode: ficha.code,
          displayName: safeDisplayName,
          axis: axis.trim().slice(0, 80) || 'Compromiso SENA',
          text: cleanText,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.CREATE,
          `fichas/${ficha.code}/reflections/${reflectionId}`
        );
      }
    },
    [ficha, profile]
  );

  const submitGamifiedEvaluation = useCallback(
    async (answers: number[], questionTimesSec: number[]): Promise<EvaluationAttempt> => {
      if (!ficha) {
        throw new Error('No hay una Ficha activa conectada en Firestore.');
      }

      const calc = calculateGamifiedResult(answers, questionTimesSec);
      const attemptId = `eval_${profile.participantId}_${Date.now()}`.slice(0, 120);
      const rawName = (profile.name || '').trim().slice(0, 120);
      const cleanName = rawName.length >= 2 ? rawName : 'Aprendiz SENA';
      const rawDoc = (profile.documentId || '').trim().slice(0, 30);
      const cleanDoc = rawDoc.length >= 4 ? rawDoc : '0000';

      const batch = writeBatch(db);
      const evalRef = doc(db, 'fichas', ficha.code, 'evaluations', attemptId);
      const lbRef = doc(db, 'fichas', ficha.code, 'leaderboard', profile.participantId);

      batch.set(evalRef, {
        attemptId,
        participantId: profile.participantId,
        fichaCode: ficha.code,
        instructorUid: ficha.instructorUid,
        name: cleanName,
        documentId: cleanDoc,
        answers,
        score: calc.score,
        totalQuestions: calc.totalQuestions,
        percentage: calc.percentage,
        basePoints: calc.basePoints,
        speedBonus: calc.speedBonus,
        streakBonus: calc.streakBonus,
        totalPoints: calc.totalPoints,
        maxStreak: calc.maxStreak,
        badges: calc.badges,
        competencyBreakdown: calc.competencyBreakdown,
        durationSec: calc.durationSec,
        submittedAt: serverTimestamp(),
      });

      batch.set(lbRef, {
        participantId: profile.participantId,
        fichaCode: ficha.code,
        instructorUid: ficha.instructorUid,
        displayName: cleanName,
        totalPoints: calc.totalPoints,
        percentage: calc.percentage,
        score: calc.score,
        maxStreak: calc.maxStreak,
        badges: calc.badges,
        durationSec: calc.durationSec,
        submittedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `fichas/${ficha.code}/evaluations/${attemptId}`);
      }

      const localAttempt: EvaluationAttempt = {
        attemptId,
        participantId: profile.participantId,
        fichaCode: ficha.code,
        instructorUid: ficha.instructorUid,
        name: cleanName,
        documentId: cleanDoc,
        answers,
        score: calc.score,
        totalQuestions: calc.totalQuestions,
        percentage: calc.percentage,
        basePoints: calc.basePoints,
        speedBonus: calc.speedBonus,
        streakBonus: calc.streakBonus,
        totalPoints: calc.totalPoints,
        maxStreak: calc.maxStreak,
        badges: calc.badges,
        competencyBreakdown: calc.competencyBreakdown,
        durationSec: calc.durationSec,
        submittedAt: new Date().toISOString(),
      };

      setLastEvalResult(localAttempt);
      return localAttempt;
    },
    [ficha, profile]
  );

  const setRolePreference = useCallback((role: UserRole) => {
    setProfile((prev) => ({ ...prev, role }));
  }, []);

  const isInstructorSession = Boolean(authUser || instructorToken);

  return {
    profile,
    enteredRole,
    instructorToken,
    isInstructorSession,
    authUser,
    authReady,
    ficha,
    fichaStatus,
    isOwnerInstructor,
    instructorFichas: authUser ? instructorFichas : serverFichas,
    checkins,
    aprendices,
    registrosEntrada,
    evaluations,
    leaderboard,
    votes,
    reflections,
    localSimulatorIds,
    lastEvalResult,
    actionError,
    setActionError,
    setLastEvalResult,
    setRolePreference,
    loginInstructorCredentials,
    enterAsApprentice,
    exitRoleSession,
    signInInstructor,
    signOutInstructor,
    switchFicha,
    createOrUpdateFicha,
    registerApprenticeCheckin,
    reportSimulatorCase,
    setActiveDilemma,
    revealCriterion,
    resetDilemmaVotes,
    setPulsePrompt,
    toggleEvaluationOpen,
    updateFichaVideos,
    toggleFichaStatus,
    castVote,
    submitReflection,
    submitGamifiedEvaluation,
  };
}
