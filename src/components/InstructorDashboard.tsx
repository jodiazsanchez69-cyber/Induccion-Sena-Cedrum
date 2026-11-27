import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Archive,
  BarChart3,
  Check,
  Copy,
  Download,
  Lock,
  LogIn,
  Plus,
  Unlock,
  Users,
  Video,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { SenaLogo } from './SenaLogo.tsx';
import { GamifiedPodium } from './GamifiedPodium.tsx';
import { QUIZ_QUESTIONS, SIMULATOR_CASES } from '../data/senaContent.ts';
import type { ConnectionState, UserProfile } from '../hooks/useFirestoreFicha.ts';
import type {
  ApprenticeCheckin,
  AprendizRecord,
  CompetencyKey,
  EvaluationAttempt,
  FichaRecord,
  LeaderboardEntry,
  RegistroEntradaRecord,
} from '../types/session.ts';
import { BADGE_DEFINITIONS } from '../utils/gamification.ts';
import {
  DEFAULT_HIMNO_VIDEO_URL,
  DEFAULT_INSTITUTIONAL_VIDEO_URL,
  parseYouTubeUrl,
} from '../utils/youtube.ts';
import type { AppSection } from './Header.tsx';

interface InstructorDashboardProps {
  authUser: User | null;
  isInstructorSession: boolean;
  isOwnerInstructor: boolean;
  ficha: FichaRecord | null;
  fichaStatus: ConnectionState;
  instructorFichas: FichaRecord[];
  checkins: ApprenticeCheckin[];
  aprendices: AprendizRecord[];
  registrosEntrada: RegistroEntradaRecord[];
  evaluations: EvaluationAttempt[];
  leaderboard: LeaderboardEntry[];
  profile: UserProfile;
  onSignInInstructor: () => Promise<void>;
  onSwitchFicha: (code: string, role?: 'instructor' | 'aprendiz') => void;
  onToggleFichaStatus: (code: string, nextStatus: 'active' | 'archived') => Promise<void>;
  onToggleEvalOpen: (open: boolean) => Promise<void>;
  onUpdateVideos: (himnoUrl: string, institutionalUrl: string) => Promise<void>;
  onOpenSessionModal: () => void;
  onNavigate: (section: AppSection) => void;
}

const COMPETENCY_LABELS: Record<CompetencyKey, string> = {
  identidad: 'Identidad y FPI',
  simbolos: 'Símbolos y Valores',
  derechos_deberes: 'Derechos y Deberes',
  faltas_proceso: 'Faltas y Debido Proceso',
  etapa_productiva: 'Etapa Productiva',
};

type DashboardTab = 'analytics' | 'roster' | 'videos';

function csvEscape(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('es-CO', {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const InstructorDashboard: React.FC<InstructorDashboardProps> = ({
  authUser,
  isInstructorSession,
  isOwnerInstructor,
  ficha,
  fichaStatus,
  instructorFichas,
  checkins,
  aprendices,
  registrosEntrada,
  evaluations,
  leaderboard,
  profile,
  onSignInInstructor,
  onSwitchFicha,
  onToggleFichaStatus,
  onToggleEvalOpen,
  onUpdateVideos,
  onOpenSessionModal,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('analytics');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'evaluated' | 'pending' | 'reinforce'>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [copiedInvite, setCopiedInvite] = useState(false);

  const [instUrlInput, setInstUrlInput] = useState(
    ficha?.institutionalVideoUrl || DEFAULT_INSTITUTIONAL_VIDEO_URL
  );
  const [himnoUrlInput, setHimnoUrlInput] = useState(
    ficha?.himnoVideoUrl || DEFAULT_HIMNO_VIDEO_URL
  );
  const [savingVideos, setSavingVideos] = useState(false);
  const [videoSavedOk, setVideoSavedOk] = useState(false);

  useEffect(() => {
    setInstUrlInput(ficha?.institutionalVideoUrl || DEFAULT_INSTITUTIONAL_VIDEO_URL);
    setHimnoUrlInput(ficha?.himnoVideoUrl || DEFAULT_HIMNO_VIDEO_URL);
    setVideoSavedOk(false);
  }, [ficha?.code, ficha?.institutionalVideoUrl, ficha?.himnoVideoUrl]);

  const averageScorePct = useMemo(() => {
    if (evaluations.length === 0) return 0;
    const sum = evaluations.reduce((acc, ev) => acc + ev.percentage, 0);
    return Math.round(sum / evaluations.length);
  }, [evaluations]);

  const averagePoints = useMemo(() => {
    if (evaluations.length === 0) return 0;
    const sum = evaluations.reduce((acc, ev) => acc + ev.totalPoints, 0);
    return Math.round(sum / evaluations.length);
  }, [evaluations]);

  const avgSimulatorPct = useMemo(() => {
    if (checkins.length === 0) return 0;
    const totalCompleted = checkins.reduce(
      (acc, c) => acc + c.completedSimulatorIds.length,
      0
    );
    return Math.round((totalCompleted / (checkins.length * SIMULATOR_CASES.length)) * 100);
  }, [checkins]);

  const competencyStats = useMemo(() => {
    const keys: CompetencyKey[] = [
      'identidad',
      'simbolos',
      'derechos_deberes',
      'faltas_proceso',
      'etapa_productiva',
    ];
    return keys.map((key) => {
      let correct = 0;
      let total = 0;
      for (const ev of evaluations) {
        const b = ev.competencyBreakdown[key];
        if (b) {
          correct += b.correct;
          total += b.total;
        }
      }
      const pct = total > 0 ? Math.round((correct / total) * 100) : null;
      return { key, label: COMPETENCY_LABELS[key], correct, total, pct };
    });
  }, [evaluations]);

  const improvementGaps = useMemo(() => {
    if (evaluations.length === 0) return [];
    return QUIZ_QUESTIONS.map((q, idx) => {
      const correctCount = evaluations.filter((ev) => ev.answers[idx] === q.correctIndex).length;
      const pct = Math.round((correctCount / evaluations.length) * 100);
      return { question: q, correctCount, total: evaluations.length, pct };
    })
      .sort((a, b) => a.pct - b.pct)
      .slice(0, 3);
  }, [evaluations]);

  // Unified roster combining check-ins + latest evaluation per participant
  const mergedRoster = useMemo(() => {
    const latestEvalByParticipant = new Map<string, EvaluationAttempt>();
    for (const ev of evaluations) {
      const existing = latestEvalByParticipant.get(ev.participantId);
      if (!existing || ev.submittedAt > existing.submittedAt) {
        latestEvalByParticipant.set(ev.participantId, ev);
      }
    }

    const seenIds = new Set<string>();
    const rows: Array<{
      participantId: string;
      name: string;
      documentId: string;
      enteredAt: string;
      simulatorCount: number;
      latestEval: EvaluationAttempt | null;
    }> = [];

    for (const a of aprendices) {
      seenIds.add(a.aprendizId);
      rows.push({
        participantId: a.aprendizId,
        name: a.nombre,
        documentId: a.documento,
        enteredAt: a.createdAt,
        simulatorCount: a.completedSimulatorIds.length,
        latestEval: latestEvalByParticipant.get(a.aprendizId) || null,
      });
    }

    for (const c of checkins) {
      if (seenIds.has(c.participantId)) continue;
      seenIds.add(c.participantId);
      rows.push({
        participantId: c.participantId,
        name: c.name,
        documentId: c.documentId,
        enteredAt: c.enteredAt,
        simulatorCount: c.completedSimulatorIds.length,
        latestEval: latestEvalByParticipant.get(c.participantId) || null,
      });
    }

    // Include evaluations if a participant submitted without a separate checkin record
    for (const ev of evaluations) {
      if (!seenIds.has(ev.participantId)) {
        seenIds.add(ev.participantId);
        rows.push({
          participantId: ev.participantId,
          name: ev.name,
          documentId: ev.documentId,
          enteredAt: ev.submittedAt,
          simulatorCount: 0,
          latestEval: ev,
        });
      }
    }

    const q = searchQuery.trim().toLowerCase();
    return rows.filter((r) => {
      const matchesSearch =
        !q || r.name.toLowerCase().includes(q) || r.documentId.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'evaluated'
          ? r.latestEval !== null
          : statusFilter === 'pending'
          ? r.latestEval === null
          : r.latestEval !== null && r.latestEval.percentage < 70;
      const matchesDate = !dateFilter || r.enteredAt.slice(0, 10) === dateFilter;
      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [aprendices, checkins, evaluations, searchQuery, statusFilter, dateFilter]);

  const handleCopyInvite = () => {
    const code = ficha?.code || profile.sessionCode;
    const url = `${window.location.origin}?ficha=${encodeURIComponent(code)}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2000);
    });
  };

  const handleExportCsv = () => {
    if (!ficha) return;
    const header = [
      'Ficha',
      'Programa',
      'Nombre Aprendiz',
      'Documento',
      'Hora Ingreso',
      'Casos Simulador',
      'Aciertos',
      'Total Preguntas',
      'Porcentaje (%)',
      'Puntos Totales',
      'Puntos Base',
      'Bono Velocidad',
      'Bono Racha',
      'Racha Maxima',
      'Insignias',
      'Duracion (s)',
      'Fecha Evaluacion',
    ];

    const rows = mergedRoster.map((row) => {
      const ev = row.latestEval;
      return [
        ficha.code,
        ficha.programName,
        row.name,
        row.documentId || 'N/A',
        row.enteredAt,
        `${row.simulatorCount}/${SIMULATOR_CASES.length}`,
        ev ? ev.score : 0,
        ev ? ev.totalQuestions : QUIZ_QUESTIONS.length,
        ev ? ev.percentage : 0,
        ev ? ev.totalPoints : 0,
        ev ? ev.basePoints : 0,
        ev ? ev.speedBonus : 0,
        ev ? ev.streakBonus : 0,
        ev ? ev.maxStreak : 0,
        ev ? ev.badges.map((b) => BADGE_DEFINITIONS[b]?.title || b).join('; ') : 'Sin evaluar',
        ev ? ev.durationSec : 0,
        ev ? ev.submittedAt : 'Pendiente',
      ];
    });

    const csv =
      '\uFEFF' +
      [header.map(csvEscape).join(','), ...rows.map((r) => r.map(csvEscape).join(','))].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `induccion_sena_ficha_${ficha.code}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSaveVideosForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingVideos(true);
    setVideoSavedOk(false);
    try {
      await onUpdateVideos(himnoUrlInput, instUrlInput);
      setVideoSavedOk(true);
    } finally {
      setSavingVideos(false);
    }
  };

  // 1. UNVERIFIED INSTRUCTOR GATE
  if (!authUser && !isInstructorSession) {
    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-8 text-center space-y-5 my-8">
        <SenaLogo className="w-12 h-12 mx-auto" />
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#2A7D00] dark:text-[#57D121]">
            Acceso exclusivo de Instructor SENA
          </p>
          <h1 className="text-2xl font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
            Inicia sesión para gestionar tus Fichas y consultar resultados
          </h1>
          <p className="text-sm text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
            Para proteger los números de documento de tus aprendices y administrar múltiples grupos en
            Firebase Firestore, autentícate con tu cuenta Google de instructor.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void onSignInInstructor()}
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#00324D] hover:bg-[#00263B] rounded-lg transition-colors cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          <span>Iniciar sesión con Google</span>
        </button>
      </div>
    );
  }

  // 1B. CREDENTIAL-AUTHENTICATED INSTRUCTOR WORKSPACE (BEFORE OPTIONAL GOOGLE LINK)
  if (!authUser && isInstructorSession) {
    return (
      <div className="space-y-8 pb-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#DCE3DE] dark:border-[#26352C] pb-5">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#2A7D00] dark:text-[#57D121]">
              Panel del Instructor SENA · Ficha activa {profile.sessionCode}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
              Opciones de Gestión y Conducción de Inducción
            </h1>
            <p className="text-sm text-[#425249] dark:text-[#B9C7BF] max-w-2xl">
              Has ingresado con tus credenciales de Instructor. Crea o selecciona una Ficha y accede
              directamente a cada módulo de la sesión.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSessionModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Crear o cambiar Ficha</span>
            </button>
            <button
              type="button"
              onClick={() => void onSignInInstructor()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#00324D] hover:bg-[#00263B] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Conectar Google (Firebase)</span>
            </button>
          </div>
        </div>

        {/* Instructor Functional Options Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <button
            type="button"
            onClick={onOpenSessionModal}
            className="text-left bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] hover:border-[#2A7D00] dark:hover:border-[#57D121] rounded-xl p-5 space-y-2 transition-colors cursor-pointer"
          >
            <p className="text-xs font-mono font-semibold text-[#2A7D00] dark:text-[#57D121]">
              01. Gestión de Fichas
            </p>
            <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
              Crear nueva Ficha
            </h2>
            <p className="text-xs text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
              Registra el código de identificación de la ficha, programa de formación y centro.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('envivo')}
            className="text-left bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] hover:border-[#2A7D00] dark:hover:border-[#57D121] rounded-xl p-5 space-y-2 transition-colors cursor-pointer"
          >
            <p className="text-xs font-mono font-semibold text-[#00324D] dark:text-[#9CD4F0]">
              02. Moderación en Sala
            </p>
            <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
              Sensibilización en Vivo
            </h2>
            <p className="text-xs text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
              Proyecta dilemas éticos, revela el criterio institucional y modera reflexiones.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('reglamento')}
            className="text-left bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] hover:border-[#2A7D00] dark:hover:border-[#57D121] rounded-xl p-5 space-y-2 transition-colors cursor-pointer"
          >
            <p className="text-xs font-mono font-semibold text-[#2A7D00] dark:text-[#57D121]">
              03. Acuerdo 009 de 2024
            </p>
            <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
              Casos del Reglamento
            </h2>
            <p className="text-xs text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
              Guía los {SIMULATOR_CASES.length} escenarios distribuidos en los 5 capítulos con tu grupo.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('identidad')}
            className="text-left bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] hover:border-[#2A7D00] dark:hover:border-[#57D121] rounded-xl p-5 space-y-2 transition-colors cursor-pointer"
          >
            <p className="text-xs font-mono font-semibold text-[#00324D] dark:text-[#9CD4F0]">
              04. Videos y Símbolos
            </p>
            <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
              Identidad e Himno
            </h2>
            <p className="text-xs text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
              Presenta el Himno, escudo, logosímbolo, valores y misión institucional SENA.
            </p>
          </button>
        </section>

        {instructorFichas.length > 0 && (
          <section className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 space-y-3">
            <h2 className="text-sm font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
              Fichas registradas en esta sesión ({instructorFichas.length})
            </h2>
            <div className="divide-y divide-[#E6ECE8] dark:divide-[#223027] border-t border-[#E6ECE8] dark:border-[#223027]">
              {instructorFichas.map((item) => (
                <div
                  key={item.code}
                  className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                >
                  <div>
                    <span className="font-mono font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                      Ficha {item.code}
                    </span>
                    <span className="mx-2 text-[#54645B]">·</span>
                    <span className="text-[#425249] dark:text-[#B9C7BF]">{item.programName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSwitchFicha(item.code, 'instructor')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      item.code === profile.sessionCode
                        ? 'bg-[#EDF7E8] dark:bg-[#172816] text-[#1D5700] dark:text-[#98EC73]'
                        : 'text-white bg-[#00324D] hover:bg-[#00263B]'
                    }`}
                  >
                    {item.code === profile.sessionCode ? 'Ficha activa' : 'Activar Ficha'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="bg-[#FAFBF9] dark:bg-[#111A15] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
              Sincronización privada en Firebase Firestore (opcional)
            </p>
            <p className="text-xs text-[#425249] dark:text-[#B9C7BF]">
              Vincula tu cuenta Google para almacenar permanentemente los listados de aprendices,
              números de documento, evaluaciones individuales y exportación CSV en la nube.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onSignInInstructor()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#00324D] hover:bg-[#00263B] rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Vincular Google</span>
          </button>
        </section>
      </div>
    );
  }

  // 2. NO ACTIVE FICHA SELECTED OR NOT OWNER
  if (!ficha || !isOwnerInstructor) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 my-8">
        <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-8 text-center space-y-4">
          <SenaLogo className="w-11 h-11 mx-auto" />
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
              {fichaStatus === 'connecting'
                ? `Cargando Ficha ${profile.sessionCode}...`
                : !ficha
                ? `La Ficha ${profile.sessionCode} aún no existe en tu historial`
                : `La Ficha ${ficha.code} pertenece a otro instructor`}
            </h1>
            <p className="text-sm text-[#425249] dark:text-[#B9C7BF]">
              Crea una nueva Ficha para tu grupo actual o selecciona una de tus Fichas guardadas en
              la nube.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSessionModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Crear o seleccionar una Ficha</span>
          </button>
        </div>

        {instructorFichas.length > 0 && (
          <section className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 space-y-3">
            <h2 className="text-sm font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
              Tus Fichas registradas ({instructorFichas.length})
            </h2>
            <div className="divide-y divide-[#E6ECE8] dark:divide-[#223027] border-t border-[#E6ECE8] dark:border-[#223027]">
              {instructorFichas.map((item) => (
                <div
                  key={item.code}
                  className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                >
                  <div>
                    <span className="font-mono font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                      Ficha {item.code}
                    </span>
                    <span className="mx-2 text-[#54645B]">·</span>
                    <span className="text-[#425249] dark:text-[#B9C7BF]">{item.programName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSwitchFicha(item.code, 'instructor')}
                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#00324D] hover:bg-[#00263B] rounded-lg transition-colors cursor-pointer"
                  >
                    Abrir Ficha
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Multi-Ficha Cohort Selector Strip */}
      <section className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="ficha-selector"
            className="text-xs font-semibold text-[#4A5950] dark:text-[#A6B5AC]"
          >
            Cohorte activa:
          </label>
          <select
            id="ficha-selector"
            value={ficha.code}
            onChange={(e) => onSwitchFicha(e.target.value, 'instructor')}
            className="px-3 py-2 text-xs font-semibold border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-[#F7F8F7] dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE] font-mono"
          >
            {instructorFichas.map((item) => (
              <option key={item.code} value={item.code}>
                Ficha {item.code} · {item.programName} (
                {item.status === 'archived' ? 'Archivada' : 'Activa'})
              </option>
            ))}
            {!instructorFichas.some((i) => i.code === ficha.code) && (
              <option value={ficha.code}>
                Ficha {ficha.code} · {ficha.programName}
              </option>
            )}
          </select>

          <button
            type="button"
            onClick={onOpenSessionModal}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#2A7D00] dark:text-[#57D121] bg-[#EDF7E8] dark:bg-[#172816] hover:bg-[#DFEFD6] dark:hover:bg-[#1E341D] rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nueva Ficha</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#54645B] dark:text-[#A6B5AC]">
          <span>Instructor: {authUser?.displayName || authUser?.email || 'Instructor SENA'}</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() =>
              void onToggleFichaStatus(
                ficha.code,
                ficha.status === 'archived' ? 'active' : 'archived'
              )
            }
            className="inline-flex items-center gap-1 font-medium text-[#00324D] dark:text-[#8CD0F2] hover:underline cursor-pointer"
          >
            <Archive className="w-3.5 h-3.5" />
            <span>{ficha.status === 'archived' ? 'Reactivar Ficha' : 'Archivar Ficha'}</span>
          </button>
        </div>
      </section>

      {/* Top Breadcrumb / Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#DCE3DE] dark:border-[#26352C] pb-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#54645B] dark:text-[#A6B5AC]">
            <span>Panel del Instructor</span>
            <span aria-hidden="true">/</span>
            <span className="font-mono font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
              Ficha {ficha.code}
            </span>
            <span aria-hidden="true">/</span>
            <span>{ficha.programName}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#2A7D00] dark:text-[#57D121]">
              {ficha.status === 'archived' ? 'Cohorte archivada' : 'Sincronía Firebase activa'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
            Seguimiento de Aprendices y Mejora de la Inducción
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyInvite}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#00324D] dark:text-[#9CD4F0] bg-[#EAF2F6] dark:bg-[#122634] hover:bg-[#DCE9F0] dark:hover:bg-[#193345] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            {copiedInvite ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedInvite ? 'Enlace copiado' : 'Invitar aprendices'}</span>
          </button>

          <button
            type="button"
            onClick={() => void onToggleEvalOpen(!ficha.evaluationOpen)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#2E3B33] dark:text-[#D5E0D9] bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#2C3D32] hover:bg-[#F7F8F7] dark:hover:bg-[#1B2920] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            {ficha.evaluationOpen ? (
              <>
                <Unlock className="w-3.5 h-3.5 text-[#2A7D00] dark:text-[#57D121]" />
                <span>Evaluación abierta</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-[#B45309] dark:text-[#FBBF24]" />
                <span>Evaluación pausada</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={mergedRoster.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-5">
          <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">Aprendices y entradas</p>
          <p className="text-2xl font-semibold text-[#0F1A14] dark:text-[#EDF2EE] mt-1 font-mono tabular-nums">
            {Math.max(aprendices.length, checkins.length)}
          </p>
          <p className="text-xs text-[#425249] dark:text-[#B9C7BF] mt-1 font-mono tabular-nums">
            {registrosEntrada.length} registros de entrada
          </p>
        </div>

        <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-5">
          <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">Evaluaciones enviadas</p>
          <p className="text-2xl font-semibold text-[#0F1A14] dark:text-[#EDF2EE] mt-1 font-mono tabular-nums">
            {evaluations.length}
          </p>
          <p className="text-xs text-[#425249] dark:text-[#B9C7BF] mt-1">
            Reto gamificado de 10 ítems
          </p>
        </div>

        <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-5">
          <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">Promedio de apropiación</p>
          <p className="text-2xl font-semibold text-[#0F1A14] dark:text-[#EDF2EE] mt-1 font-mono tabular-nums">
            {evaluations.length > 0 ? `${averageScorePct}%` : '—'}
          </p>
          <p className="text-xs text-[#425249] dark:text-[#B9C7BF] mt-1 font-mono tabular-nums">
            {evaluations.length > 0 ? `${averagePoints} pts promedio` : 'Meta: ≥ 70%'}
          </p>
        </div>

        <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-5">
          <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">Avance en Simulador</p>
          <p className="text-2xl font-semibold text-[#0F1A14] dark:text-[#EDF2EE] mt-1 font-mono tabular-nums">
            {Math.max(aprendices.length, checkins.length) > 0 ? `${avgSimulatorPct}%` : '—'}
          </p>
          <p className="text-xs text-[#425249] dark:text-[#B9C7BF] mt-1">
            {SIMULATOR_CASES.length} escenarios del Reglamento
          </p>
        </div>
      </section>

      {/* Dashboard Internal Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Vistas del panel del instructor"
        className="inline-flex items-center gap-1 p-1 bg-[#EEF2EF] dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-lg"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'analytics'}
          onClick={() => setActiveTab('analytics')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'analytics'
              ? 'bg-white dark:bg-[#1E2D24] text-[#0F1A14] dark:text-[#EDF2EE] shadow-sm'
              : 'text-[#4A5950] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE]'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Analítica y Podio</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'roster'}
          onClick={() => setActiveTab('roster')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'roster'
              ? 'bg-white dark:bg-[#1E2D24] text-[#0F1A14] dark:text-[#EDF2EE] shadow-sm'
              : 'text-[#4A5950] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Bitácora de Ingresos ({mergedRoster.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'videos'}
          onClick={() => setActiveTab('videos')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'videos'
              ? 'bg-white dark:bg-[#1E2D24] text-[#0F1A14] dark:text-[#EDF2EE] shadow-sm'
              : 'text-[#4A5950] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE]'
          }`}
        >
          <Video className="w-3.5 h-3.5" />
          <span>Videos y Conducción</span>
        </button>
      </div>

      {/* TAB 1: ANALYTICS, GAPS & PODIUM */}
      {activeTab === 'analytics' && (
        <div className="space-y-8">
          {evaluations.length === 0 ? (
            <section className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-8 text-center space-y-4">
              <SenaLogo className="w-11 h-11 mx-auto" />
              <div className="max-w-lg mx-auto space-y-1.5">
                <h2 className="text-lg font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                  Aún no hay evaluaciones enviadas en la Ficha {ficha.code}
                </h2>
                <p className="text-sm text-[#425249] dark:text-[#B9C7BF]">
                  Ya hay{' '}
                  <span className="font-mono font-semibold">{checkins.length}</span> ingresos
                  registrados. Comparte el enlace de invitación para que los aprendices completen el
                  reto gamificado.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('envivo')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] rounded-lg transition-colors cursor-pointer"
                >
                  Dirigir sensibilización en vivo
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('roster')}
                  className="px-4 py-2 text-xs font-semibold text-[#00324D] dark:text-[#9CD4F0] bg-[#EAF2F6] dark:bg-[#122634] hover:bg-[#DCE9F0] dark:hover:bg-[#193345] rounded-lg transition-colors cursor-pointer"
                >
                  Ver aprendices registrados
                </button>
              </div>
            </section>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <section className="lg:col-span-6 bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 space-y-5">
                <div>
                  <h2 className="text-lg font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                    Dominio por eje de inducción
                  </h2>
                  <p className="text-xs text-[#54645B] dark:text-[#A6B5AC] mt-0.5">
                    Porcentaje consolidado de respuestas correctas de la ficha en cada componente.
                  </p>
                </div>

                <div className="space-y-4">
                  {competencyStats.map((comp) => {
                    const pct = comp.pct ?? 0;
                    const low = pct < 70;
                    return (
                      <div key={comp.key} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#0F1A14] dark:text-[#EDF2EE]">
                            {comp.label}
                          </span>
                          <span className="font-mono tabular-nums text-[#425249] dark:text-[#B9C7BF]">
                            {pct}% ({comp.correct}/{comp.total}) ·{' '}
                            <span
                              className={
                                low
                                  ? 'text-[#B45309] dark:text-[#FBBF24] font-semibold'
                                  : 'text-[#2A7D00] dark:text-[#57D121]'
                              }
                            >
                              {low ? 'Reforzar' : 'Consolidado'}
                            </span>
                          </span>
                        </div>
                        <div className="h-2.5 w-full bg-[#EEF2EF] dark:bg-[#0E1712] rounded-md overflow-hidden">
                          <div
                            className={`h-full rounded-md transition-all ${
                              low ? 'bg-[#D97706]' : 'bg-[#2A7D00] dark:bg-[#49B81A]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="lg:col-span-6 bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                      Oportunidades de mejora en la inducción
                    </h2>
                    <p className="text-xs text-[#54645B] dark:text-[#A6B5AC] mt-0.5">
                      Temas con menor apropiación en la ficha y acción pedagógica sugerida.
                    </p>
                  </div>
                  <AlertCircle className="w-5 h-5 text-[#D97706] dark:text-[#FBBF24] shrink-0" />
                </div>

                <div className="divide-y divide-[#E6ECE8] dark:divide-[#223027] border-t border-[#E6ECE8] dark:border-[#223027]">
                  {improvementGaps.map((gap) => (
                    <div key={gap.question.id} className="py-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                          {gap.question.competencyLabel} · {gap.question.articleRef}
                        </span>
                        <span className="font-mono tabular-nums font-semibold text-[#B45309] dark:text-[#FBBF24]">
                          {gap.pct}% acierto ({gap.correctCount}/{gap.total})
                        </span>
                      </div>
                      <p className="text-xs text-[#425249] dark:text-[#B9C7BF] line-clamp-2">
                        {gap.question.prompt}
                      </p>
                      <p className="text-xs text-[#1E2923] dark:text-[#D5E0D9] bg-[#F4F7F5] dark:bg-[#0E1712] rounded-md px-3 py-2">
                        <strong className="font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                          Acción sugerida:{' '}
                        </strong>
                        {gap.question.improvementRecommendation}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          <GamifiedPodium
            entries={leaderboard}
            currentParticipantId={profile.participantId}
            fichaCode={ficha.code}
          />

          {instructorFichas.length > 0 && (
            <section className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-[#E6ECE8] dark:border-[#223027]">
                <h2 className="text-lg font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                  Gestión Multi-Cohorte · Tus Fichas ({instructorFichas.length})
                </h2>
                <p className="text-xs text-[#54645B] dark:text-[#A6B5AC] mt-0.5">
                  Cambia de grupo o verifica qué Fichas tienen videos y evaluación habilitada.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E6ECE8] dark:border-[#223027] bg-[#FAFBF9] dark:bg-[#0E1712] font-semibold text-[#4A5950] dark:text-[#A6B5AC]">
                      <th className="py-2.5 px-5">Ficha</th>
                      <th className="py-2.5 px-4">Programa</th>
                      <th className="py-2.5 px-4">Estado</th>
                      <th className="py-2.5 px-4">Evaluación</th>
                      <th className="py-2.5 px-4">Videos YT</th>
                      <th className="py-2.5 px-5 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6ECE8] dark:divide-[#223027]">
                    {instructorFichas.map((item) => {
                      const isCurrent = item.code === ficha.code;
                      const videosConfigured = Boolean(
                        item.institutionalVideoUrl || item.himnoVideoUrl
                      );
                      return (
                        <tr
                          key={item.code}
                          className={
                            isCurrent
                              ? 'bg-[#F3F9F0] dark:bg-[#172816]'
                              : 'hover:bg-[#F7F9F7] dark:hover:bg-[#18241D]'
                          }
                        >
                          <td className="py-2.5 px-5 font-mono font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                            {item.code}
                          </td>
                          <td className="py-2.5 px-4 text-[#2E3B33] dark:text-[#D5E0D9]">
                            {item.programName}
                          </td>
                          <td className="py-2.5 px-4">
                            <span
                              className={
                                item.status === 'archived'
                                  ? 'text-[#54645B] dark:text-[#A6B5AC]'
                                  : 'font-semibold text-[#2A7D00] dark:text-[#57D121]'
                              }
                            >
                              {item.status === 'archived' ? 'Archivada' : 'Activa'}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-[#425249] dark:text-[#B9C7BF]">
                            {item.evaluationOpen ? 'Abierta' : 'Pausada'}
                          </td>
                          <td className="py-2.5 px-4 text-[#425249] dark:text-[#B9C7BF]">
                            {videosConfigured ? 'Configurados' : 'Pendientes'}
                          </td>
                          <td className="py-2.5 px-5 text-right">
                            {isCurrent ? (
                              <span className="font-semibold text-[#2A7D00] dark:text-[#57D121]">
                                En pantalla
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onSwitchFicha(item.code, 'instructor')}
                                className="font-semibold text-[#00324D] dark:text-[#8CD0F2] hover:underline cursor-pointer"
                              >
                                Abrir cohorte
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 2: MERGED CHECK-IN & EVALUATION ROSTER */}
      {activeTab === 'roster' && (
        <>
        <section className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl overflow-hidden">
          <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#E6ECE8] dark:border-[#223027]">
            <div>
              <h2 className="text-lg font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                Bitácora de Ingresos y Evaluaciones · Ficha {ficha.code}
              </h2>
              <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">
                Registro persistente de aprendices que ingresaron a la plataforma, su avance en el
                simulador y su desempeño gamificado.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as 'all' | 'evaluated' | 'pending' | 'reinforce'
                  )
                }
                aria-label="Filtrar por estado de evaluación"
                className="px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-[#F7F8F7] dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
              >
                <option value="all">Todos los estados</option>
                <option value="evaluated">Evaluación enviada</option>
                <option value="pending">En inducción (sin eval.)</option>
                <option value="reinforce">Por reforzar (&lt; 70%)</option>
              </select>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filtrar por fecha de ingreso"
                className="px-3 py-2 text-xs font-mono border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-[#F7F8F7] dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar nombre o documento..."
                className="px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-[#F7F8F7] dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE] placeholder:text-[#738279] w-full sm:w-52"
              />
            </div>
          </div>

          {mergedRoster.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#54645B] dark:text-[#A6B5AC]">
              No hay ingresos ni evaluaciones que coincidan con el filtro actual.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E6ECE8] dark:border-[#223027] bg-[#FAFBF9] dark:bg-[#0E1712] text-xs font-semibold text-[#4A5950] dark:text-[#A6B5AC]">
                    <th className="py-3 px-5">Aprendiz</th>
                    <th className="py-3 px-4">Documento</th>
                    <th className="py-3 px-4">Ingreso</th>
                    <th className="py-3 px-4 text-right">Simulador</th>
                    <th className="py-3 px-4 text-right">Aciertos</th>
                    <th className="py-3 px-4 text-right">Puntos</th>
                    <th className="py-3 px-4 text-right">Racha</th>
                    <th className="py-3 px-5 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6ECE8] dark:divide-[#223027] text-sm">
                  {mergedRoster.map((row) => {
                    const ev = row.latestEval;
                    const ok = ev ? ev.percentage >= 70 : false;
                    return (
                      <tr
                        key={row.participantId}
                        className="hover:bg-[#F7F9F7] dark:hover:bg-[#18241D]"
                      >
                        <td className="py-3 px-5 font-medium text-[#0F1A14] dark:text-[#EDF2EE]">
                          {row.name}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#54645B] dark:text-[#A6B5AC]">
                          {row.documentId || 'Sin registro'}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#54645B] dark:text-[#A6B5AC]">
                          {formatDateTime(row.enteredAt)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-[#425249] dark:text-[#B9C7BF]">
                          {row.simulatorCount}/{SIMULATOR_CASES.length}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#0F1A14] dark:text-[#EDF2EE]">
                          {ev ? `${ev.score}/${ev.totalQuestions} (${ev.percentage}%)` : '—'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#2A7D00] dark:text-[#57D121]">
                          {ev ? `${ev.totalPoints} pts` : '—'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-[#54645B] dark:text-[#A6B5AC]">
                          {ev ? `${ev.maxStreak}x` : '—'}
                        </td>
                        <td className="py-3 px-5 text-right text-xs font-semibold">
                          {ev ? (
                            <span
                              className={
                                ok
                                  ? 'text-[#2A7D00] dark:text-[#57D121]'
                                  : 'text-[#B45309] dark:text-[#FBBF24]'
                              }
                            >
                              {ok ? 'Satisfactorio' : 'Reforzar'}
                            </span>
                          ) : (
                            <span className="text-[#54645B] dark:text-[#A6B5AC]">
                              En inducción
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {registrosEntrada.length > 0 && (
          <section className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl overflow-hidden mt-6">
            <div className="p-5 sm:p-6 border-b border-[#E6ECE8] dark:border-[#223027]">
              <h3 className="text-base font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                Historial Cronológico de Registros de Entrada ({registrosEntrada.length})
              </h3>
              <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">
                Cada ingreso validado queda auditado con su Ficha ID, documento y marca temporal.
              </p>
            </div>
            <div className="overflow-x-auto max-h-72 overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E6ECE8] dark:border-[#223027] bg-[#FAFBF9] dark:bg-[#0E1712] text-xs font-semibold text-[#4A5950] dark:text-[#A6B5AC]">
                    <th className="py-2.5 px-5">Aprendiz</th>
                    <th className="py-2.5 px-4">Documento</th>
                    <th className="py-2.5 px-4">Ficha ID</th>
                    <th className="py-2.5 px-4">Origen</th>
                    <th className="py-2.5 px-5 text-right">Fecha y Hora</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6ECE8] dark:divide-[#223027] text-xs">
                  {registrosEntrada.map((reg) => (
                    <tr
                      key={reg.registroId}
                      className="hover:bg-[#F7F9F7] dark:hover:bg-[#18241D]"
                    >
                      <td className="py-2.5 px-5 font-medium text-[#0F1A14] dark:text-[#EDF2EE]">
                        {reg.nombre}
                      </td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-[#54645B] dark:text-[#A6B5AC]">
                        {reg.documento}
                      </td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-[#2A7D00] dark:text-[#57D121]">
                        {reg.fichaId}
                      </td>
                      <td className="py-2.5 px-4 text-[#425249] dark:text-[#B9C7BF]">
                        {reg.origin === 'evaluacion'
                          ? 'Evaluación'
                          : reg.origin === 'enlace_ficha'
                          ? 'Enlace Ficha'
                          : 'Registro rápido'}
                      </td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums text-[#54645B] dark:text-[#A6B5AC]">
                        {formatDateTime(reg.enteredAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        </>
      )}

      {/* TAB 3: CONFIGURABLE YOUTUBE VIDEOS & SESSION CONTROLS */}
      {activeTab === 'videos' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveVideosForm}
            className="lg:col-span-7 bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 space-y-5"
          >
            <div>
              <h2 className="text-lg font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                Videos Institucionales de YouTube · Ficha {ficha.code}
              </h2>
              <p className="text-xs text-[#54645B] dark:text-[#A6B5AC] mt-0.5">
                Los enlaces que guardes aquí aparecerán reproducibles directamente en el módulo de
                Identidad SENA para todos tus aprendices.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="dash-inst-url"
                  className="block text-xs font-semibold text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
                >
                  Enlace de YouTube — Presentación Institucional del SENA
                </label>
                <input
                  id="dash-inst-url"
                  type="text"
                  value={instUrlInput}
                  onChange={(e) => setInstUrlInput(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                />
                {instUrlInput.trim() && (
                  <p className="text-[11px] mt-1 font-mono text-[#54645B] dark:text-[#A6B5AC]">
                    {parseYouTubeUrl(instUrlInput).valid
                      ? `Video válido detectado (${parseYouTubeUrl(instUrlInput).videoId})`
                      : 'Formato de enlace no reconocido'}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="dash-himno-url"
                  className="block text-xs font-semibold text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
                >
                  Enlace de YouTube — Himno Oficial del SENA
                </label>
                <input
                  id="dash-himno-url"
                  type="text"
                  value={himnoUrlInput}
                  onChange={(e) => setHimnoUrlInput(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                />
                {himnoUrlInput.trim() && (
                  <p className="text-[11px] mt-1 font-mono text-[#54645B] dark:text-[#A6B5AC]">
                    {parseYouTubeUrl(himnoUrlInput).valid
                      ? `Video válido detectado (${parseYouTubeUrl(himnoUrlInput).videoId})`
                      : 'Formato de YouTube no reconocido'}
                  </p>
                )}
              </div>
            </div>

            {videoSavedOk && (
              <p className="text-xs font-semibold text-[#2A7D00] dark:text-[#57D121]">
                Enlaces guardados en Firebase Firestore para la Ficha {ficha.code}.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('identidad')}
                className="text-xs font-semibold text-[#00324D] dark:text-[#8CD0F2] hover:underline cursor-pointer"
              >
                Ver reproductor en Identidad SENA
              </button>
              <button
                type="submit"
                disabled={savingVideos}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {savingVideos ? 'Guardando...' : 'Guardar videos de la Ficha'}
              </button>
            </div>
          </form>

          <div className="lg:col-span-5 bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
              Conducción rápida de la jornada
            </h2>
            <p className="text-xs text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
              Recomendación de secuencia pedagógica para una sesión de inducción SENA:
            </p>
            <ol className="space-y-2.5 text-xs text-[#2E3B33] dark:text-[#D5E0D9] list-decimal list-inside">
              <li>Proyectar el Himno del SENA y la Presentación Institucional en Identidad.</li>
              <li>
                Asignar los {SIMULATOR_CASES.length} casos del Simulador del Reglamento en grupos o
                individualmente.
              </li>
              <li>Dirigir los dilemas en vivo en Sensibilización y revelar el criterio SENA.</li>
              <li>Habilitar la Evaluación Gamificada y revisar brechas + podio en este panel.</li>
            </ol>
            <div className="pt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('envivo')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#00324D] hover:bg-[#00263B] rounded-lg transition-colors cursor-pointer"
              >
                Ir a Sensibilización en Vivo
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
