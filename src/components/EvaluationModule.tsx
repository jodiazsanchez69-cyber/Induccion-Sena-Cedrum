import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Flame,
  Lock,
  Play,
  RotateCcw,
  Timer,
  Trophy,
  UserCheck,
  XCircle,
  Zap,
} from 'lucide-react';
import { SenaLogo } from './SenaLogo.tsx';
import { GamifiedPodium } from './GamifiedPodium.tsx';
import { QUIZ_QUESTIONS } from '../data/senaContent.ts';
import type { ConnectionState, UserProfile } from '../hooks/useFirestoreFicha.ts';
import type { EvaluationAttempt, FichaRecord, LeaderboardEntry } from '../types/session.ts';
import { BADGE_DEFINITIONS, QUESTION_TIME_WINDOW_SEC } from '../utils/gamification.ts';

interface EvaluationModuleProps {
  ficha: FichaRecord | null;
  fichaStatus: ConnectionState;
  profile: UserProfile;
  leaderboard: LeaderboardEntry[];
  lastEvalResult: EvaluationAttempt | null;
  onClearLastResult: () => void;
  onRegisterApprentice: (params: {
    fichaCode: string;
    name: string;
    documentId: string;
    origin?: 'modal' | 'evaluacion' | 'enlace_ficha';
  }) => Promise<void>;
  onSubmitEvaluation: (answers: number[], questionTimesSec: number[]) => Promise<EvaluationAttempt>;
  onOpenSessionModal: () => void;
  onGoToInstructor: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export const EvaluationModule: React.FC<EvaluationModuleProps> = ({
  ficha,
  fichaStatus,
  profile,
  leaderboard,
  lastEvalResult,
  onClearLastResult,
  onRegisterApprentice,
  onSubmitEvaluation,
  onOpenSessionModal,
  onGoToInstructor,
}) => {
  const [phase, setPhase] = useState<'briefing' | 'playing'>('briefing');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [questionTimes, setQuestionTimes] = useState<number[]>([]);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_TIME_WINDOW_SEC);
  const [liveStreak, setLiveStreak] = useState(0);
  const [livePoints, setLivePoints] = useState(0);
  const [lastGain, setLastGain] = useState<{
    base: number;
    speed: number;
    streak: number;
    correct: boolean;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Inline check-in form state for apprentices who haven't checked in for this Ficha
  const [checkinName, setCheckinName] = useState(profile.name);
  const [checkinDoc, setCheckinDoc] = useState(profile.documentId);
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkinError, setCheckinError] = useState<string | null>(null);

  const questionStartMsRef = useRef<number>(Date.now());

  const existingAttempt =
    lastEvalResult &&
    lastEvalResult.fichaCode === ficha?.code &&
    lastEvalResult.participantId === profile.participantId
      ? lastEvalResult
      : null;

  useEffect(() => {
    setCheckinName(profile.name);
    setCheckinDoc(profile.documentId);
  }, [profile.name, profile.documentId]);

  useEffect(() => {
    setPhase('briefing');
    setCurrentIdx(0);
    setAnswers([]);
    setQuestionTimes([]);
    setSelectedChoice(null);
    setLiveStreak(0);
    setLivePoints(0);
    setLastGain(null);
    setSubmitError(null);
  }, [ficha?.code]);

  // Countdown timer during active question before answering
  useEffect(() => {
    if (phase !== 'playing' || selectedChoice !== null || existingAttempt) return;
    questionStartMsRef.current = Date.now();
    setSecondsLeft(QUESTION_TIME_WINDOW_SEC);

    const timer = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - questionStartMsRef.current) / 1000);
      const rem = Math.max(0, QUESTION_TIME_WINDOW_SEC - elapsed);
      setSecondsLeft(rem);
    }, 250);

    return () => window.clearInterval(timer);
  }, [phase, currentIdx, selectedChoice, existingAttempt]);

  if (fichaStatus !== 'connected' || !ficha) {
    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-8 text-center space-y-4 my-8">
        <SenaLogo className="w-11 h-11 mx-auto" />
        <h1 className="text-xl font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
          {fichaStatus === 'connecting'
            ? `Conectando con la Ficha ${profile.sessionCode}...`
            : `La Ficha ${profile.sessionCode} no está disponible en la nube`}
        </h1>
        <p className="text-sm text-[#425249] dark:text-[#B9C7BF]">
          Verifica el código de tu Ficha o solicita a tu instructor crear el grupo en Firebase para
          habilitar la evaluación y el podio en vivo.
        </p>
        <button
          type="button"
          onClick={onOpenSessionModal}
          className="px-5 py-2.5 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] rounded-lg transition-colors cursor-pointer"
        >
          Ingresar o configurar Ficha
        </button>
      </div>
    );
  }

  const needsApprenticeCheckin =
    profile.role === 'aprendiz' && profile.checkedInFicha !== ficha.code;

  const handleInlineCheckin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckingIn(true);
    setCheckinError(null);
    try {
      await onRegisterApprentice({
        fichaCode: ficha.code,
        name: checkinName,
        documentId: checkinDoc,
        origin: 'evaluacion',
      });
    } catch (err) {
      setCheckinError(
        err instanceof Error ? err.message : 'No fue posible registrar tu ingreso.'
      );
    } finally {
      setCheckingIn(false);
    }
  };

  if (needsApprenticeCheckin) {
    return (
      <div className="max-w-xl mx-auto space-y-6 py-6">
        <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3">
            <UserCheck className="w-6 h-6 text-[#2A7D00] dark:text-[#57D121] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-medium text-[#2A7D00] dark:text-[#57D121]">
                Ficha {ficha.code} · {ficha.programName}
              </p>
              <h1 className="text-xl font-bold text-[#0F1A14] dark:text-[#EDF2EE] mt-0.5">
                Registra tu ingreso antes de iniciar la evaluación
              </h1>
              <p className="text-xs text-[#425249] dark:text-[#B9C7BF] mt-1 leading-relaxed">
                Tu asistencia y resultado quedarán guardados en la bitácora del instructor para el
                seguimiento de la Ficha {ficha.code}.
              </p>
            </div>
          </div>

          <form onSubmit={handleInlineCheckin} className="space-y-4">
            <div>
              <label
                htmlFor="eval-checkin-name"
                className="block text-xs font-semibold text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
              >
                Nombre completo *
              </label>
              <input
                id="eval-checkin-name"
                type="text"
                required
                minLength={2}
                value={checkinName}
                onChange={(e) => setCheckinName(e.target.value)}
                placeholder="Ej. Laura Camila Gómez"
                className="w-full px-3 py-2 text-sm border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
              />
            </div>

            <div>
              <label
                htmlFor="eval-checkin-doc"
                className="block text-xs font-semibold text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
              >
                Número de Documento (CC / TI) *
              </label>
              <input
                id="eval-checkin-doc"
                type="text"
                required
                minLength={4}
                value={checkinDoc}
                onChange={(e) => setCheckinDoc(e.target.value)}
                placeholder="Ej. 1005482910"
                className="w-full px-3 py-2 text-sm font-mono border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
              />
            </div>

            {checkinError && (
              <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]" role="alert">
                {checkinError}
              </p>
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onOpenSessionModal}
                className="px-4 py-2 text-xs font-medium text-[#4A5950] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE] cursor-pointer"
              >
                Cambiar Ficha
              </button>
              <button
                type="submit"
                disabled={checkingIn}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {checkingIn ? 'Registrando...' : 'Confirmar ingreso e ir al reto'}
              </button>
            </div>
          </form>
        </div>

        <GamifiedPodium
          entries={leaderboard}
          currentParticipantId={profile.participantId}
          fichaCode={ficha.code}
        />
      </div>
    );
  }

  if (!ficha.evaluationOpen && profile.role === 'aprendiz' && !existingAttempt) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 my-8">
        <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-8 text-center space-y-3">
          <Lock className="w-8 h-8 text-[#54645B] dark:text-[#A6B5AC] mx-auto" />
          <h1 className="text-xl font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
            Evaluación en pausa por el Instructor
          </h1>
          <p className="text-sm text-[#425249] dark:text-[#B9C7BF]">
            El instructor de la Ficha {ficha.code} habilitará el reto gamificado cuando finalice el
            bloque de sensibilización.
          </p>
        </div>

        <GamifiedPodium
          entries={leaderboard}
          currentParticipantId={profile.participantId}
          fichaCode={ficha.code}
        />
      </div>
    );
  }

  const handleStartChallenge = () => {
    setPhase('playing');
    setCurrentIdx(0);
    setAnswers([]);
    setQuestionTimes([]);
    setSelectedChoice(null);
    setLiveStreak(0);
    setLivePoints(0);
    setLastGain(null);
    setSubmitError(null);
    questionStartMsRef.current = Date.now();
    setSecondsLeft(QUESTION_TIME_WINDOW_SEC);
  };

  const handleAnswerQuestion = (optIdx: number) => {
    if (selectedChoice !== null) return;
    const q = QUIZ_QUESTIONS[currentIdx];
    const elapsedSec = Math.max(
      1,
      Math.round((Date.now() - questionStartMsRef.current) / 1000)
    );
    const isCorrect = optIdx === q.correctIndex;

    let base = 0;
    let speed = 0;
    let streak = 0;
    let nextStreak = 0;

    if (isCorrect) {
      nextStreak = liveStreak + 1;
      base = 100;
      const remaining = Math.max(0, QUESTION_TIME_WINDOW_SEC - elapsedSec);
      speed = Math.round((remaining / QUESTION_TIME_WINDOW_SEC) * 50);
      if (nextStreak >= 2) {
        streak = Math.min(50, (nextStreak - 1) * 25);
      }
    }

    setSelectedChoice(optIdx);
    setAnswers((prev) => [...prev, optIdx]);
    setQuestionTimes((prev) => [...prev, elapsedSec]);
    setLiveStreak(nextStreak);
    setLivePoints((prev) => prev + base + speed + streak);
    setLastGain({ base, speed, streak, correct: isCorrect });
  };

  const handleAdvanceQuestion = async () => {
    if (currentIdx + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedChoice(null);
      setLastGain(null);
      questionStartMsRef.current = Date.now();
      setSecondsLeft(QUESTION_TIME_WINDOW_SEC);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmitEvaluation(answers, questionTimes);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar tu resultado en Firebase. Intenta nuevamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    onClearLastResult();
    handleStartChallenge();
  };

  // COMPLETED VIEW
  if (existingAttempt) {
    const passed = existingAttempt.percentage >= 70;
    const badgeList = Object.values(BADGE_DEFINITIONS);

    return (
      <div className="space-y-8 pb-12">
        {/* Hero Result Banner */}
        <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <SenaLogo className="w-11 h-11 shrink-0 hidden sm:block mt-0.5" />
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#2A7D00] dark:text-[#57D121]">
                Resultado gamificado guardado en la nube · Ficha {ficha.code}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
                {existingAttempt.name} ·{' '}
                <span className="font-mono tabular-nums text-[#2A7D00] dark:text-[#57D121]">
                  {existingAttempt.totalPoints} pts
                </span>
              </h1>
              <p className="text-sm text-[#425249] dark:text-[#B9C7BF]">
                Obtuviste{' '}
                <span className="font-mono tabular-nums font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                  {existingAttempt.score} de {existingAttempt.totalQuestions}
                </span>{' '}
                aciertos ({existingAttempt.percentage}%) en{' '}
                <span className="font-mono tabular-nums">{existingAttempt.durationSec}s</span>.{' '}
                {passed
                  ? 'Excelente nivel de comprensión normativa e identidad SENA.'
                  : 'Te recomendamos repasar el Simulador del Reglamento y volver a intentarlo.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#2E3B33] dark:text-[#EDF2EE] bg-[#EEF2EF] dark:bg-[#1B2920] hover:bg-[#E1E7E2] dark:hover:bg-[#25382C] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Repetir reto</span>
            </button>
            {profile.role === 'instructor' && (
              <button
                type="button"
                onClick={onGoToInstructor}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#00324D] hover:bg-[#00263B] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Ver panel del instructor
              </button>
            )}
          </div>
        </div>

        {/* Gamified Points Breakdown */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-4">
            <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">Puntos por aciertos</p>
            <p className="text-2xl font-semibold text-[#0F1A14] dark:text-[#EDF2EE] mt-1 font-mono tabular-nums">
              +{existingAttempt.basePoints}
            </p>
            <p className="text-xs text-[#425249] dark:text-[#B9C7BF] mt-0.5">100 pts por acierto</p>
          </div>

          <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-4">
            <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">Bono por velocidad</p>
            <p className="text-2xl font-semibold text-[#2A7D00] dark:text-[#57D121] mt-1 font-mono tabular-nums">
              +{existingAttempt.speedBonus}
            </p>
            <p className="text-xs text-[#425249] dark:text-[#B9C7BF] mt-0.5">
              Ventana de {QUESTION_TIME_WINDOW_SEC}s por reto
            </p>
          </div>

          <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-4">
            <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">Bono por racha</p>
            <p className="text-2xl font-semibold text-[#D97706] dark:text-[#FBBF24] mt-1 font-mono tabular-nums">
              +{existingAttempt.streakBonus}
            </p>
            <p className="text-xs text-[#425249] dark:text-[#B9C7BF] mt-0.5">
              Racha máxima: <span className="font-mono">{existingAttempt.maxStreak}x</span>
            </p>
          </div>

          <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-4">
            <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">Insignias SENA</p>
            <p className="text-2xl font-semibold text-[#00324D] dark:text-[#8CD0F2] mt-1 font-mono tabular-nums">
              {existingAttempt.badges.length}/{badgeList.length}
            </p>
            <p className="text-xs text-[#425249] dark:text-[#B9C7BF] mt-0.5">
              Logros desbloqueados
            </p>
          </div>
        </section>

        {/* SENA Badges Grid */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
            Insignias de Apropiación SENA
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {badgeList.map((badge) => {
              const unlocked = existingAttempt.badges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-xl border p-4 space-y-1.5 transition-colors ${
                    unlocked
                      ? 'border-[#2A7D00] dark:border-[#57D121] bg-[#F3F9F0] dark:bg-[#172816]'
                      : 'border-[#DCE3DE] dark:border-[#26352C] bg-[#FAFBF9] dark:bg-[#0E1712] opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Award
                      className={`w-4 h-4 shrink-0 ${
                        unlocked
                          ? 'text-[#2A7D00] dark:text-[#57D121]'
                          : 'text-[#738279] dark:text-[#6B7A71]'
                      }`}
                    />
                    <span
                      className={`text-[11px] font-semibold ${
                        unlocked
                          ? 'text-[#1D5700] dark:text-[#98EC73]'
                          : 'text-[#54645B] dark:text-[#A6B5AC]'
                      }`}
                    >
                      {unlocked ? 'Desbloqueada' : 'Pendiente'}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
                    {badge.title}
                  </p>
                  <p className="text-xs text-[#425249] dark:text-[#B9C7BF] leading-snug">
                    {badge.criteriaLabel}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Live Podium */}
        <GamifiedPodium
          entries={leaderboard}
          currentParticipantId={profile.participantId}
          fichaCode={ficha.code}
        />

        {/* Competency Summary */}
        <section className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Object.entries(existingAttempt.competencyBreakdown).map(([key, stats]) => {
            const labelMap: Record<string, string> = {
              identidad: 'Identidad y FPI',
              simbolos: 'Símbolos y Valores',
              derechos_deberes: 'Derechos y Deberes',
              faltas_proceso: 'Faltas y Proceso',
              etapa_productiva: 'Etapa Productiva',
            };
            const pct = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
            return (
              <div
                key={key}
                className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-4 space-y-1"
              >
                <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">
                  {labelMap[key] || key}
                </p>
                <p className="text-xl font-semibold text-[#0F1A14] dark:text-[#EDF2EE] font-mono tabular-nums">
                  {stats.correct}/{stats.total}
                </p>
                <p className="text-xs font-mono tabular-nums text-[#2A7D00] dark:text-[#57D121]">
                  {pct}% acierto
                </p>
              </div>
            );
          })}
        </section>

        {/* Detailed Question Review */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
            Retroalimentación normativa pregunta por pregunta
          </h2>
          <div className="space-y-4">
            {QUIZ_QUESTIONS.map((q, idx) => {
              const userChoice = existingAttempt.answers[idx];
              const isRight = userChoice === q.correctIndex;
              return (
                <article
                  key={q.id}
                  className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-5 sm:p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#54645B] dark:text-[#A6B5AC]">
                    <span>
                      Pregunta {idx + 1} · {q.competencyLabel} · {q.articleRef}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isRight
                          ? 'text-[#2A7D00] dark:text-[#57D121]'
                          : 'text-[#B91C1C] dark:text-[#FCA5A5]'
                      }`}
                    >
                      {isRight ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Correcta</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Por reforzar</span>
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                    {q.prompt}
                  </p>
                  <p className="text-xs text-[#425249] dark:text-[#B9C7BF]">
                    <strong className="font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                      Tu respuesta:{' '}
                    </strong>
                    {q.options[userChoice] ?? 'Sin respuesta'}
                  </p>
                  {!isRight && (
                    <p className="text-xs text-[#1D5700] dark:text-[#98EC73]">
                      <strong className="font-semibold">Respuesta esperada: </strong>
                      {q.options[q.correctIndex]}
                    </p>
                  )}
                  <p className="text-sm text-[#34423A] dark:text-[#D1DDD6] bg-[#F4F7F5] dark:bg-[#0E1712] rounded-lg p-3 leading-relaxed">
                    {q.explanation}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // BRIEFING SCREEN BEFORE STARTING GAMIFIED CHALLENGE
  if (phase === 'briefing') {
    return (
      <div className="max-w-4xl mx-auto space-y-8 pb-12">
        <section className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6ECE8] dark:border-[#223027] pb-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#2A7D00] dark:text-[#57D121]">
                Evaluación Gamificada · Ficha {ficha.code}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
                Reto de Apropiación SENA
              </h1>
              <p className="text-sm text-[#425249] dark:text-[#B9C7BF]">
                Participante:{' '}
                <strong className="font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                  {profile.name || 'Participante SENA'}
                </strong>
                {profile.documentId ? ` · Doc. ${profile.documentId}` : ''}
              </p>
            </div>
            <SenaLogo className="w-11 h-11 shrink-0 hidden sm:block" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-lg border border-[#DCE3DE] dark:border-[#26352C] bg-[#FAFBF9] dark:bg-[#0E1712] p-4 space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#2A7D00] dark:text-[#57D121]">
                <Zap className="w-4 h-4" />
                <span>Puntos por velocidad</span>
              </div>
              <p className="text-xs text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
                Cada acierto suma <strong className="font-mono">100 pts</strong> base más hasta{' '}
                <strong className="font-mono">+50 pts</strong> si respondes dentro de los primeros{' '}
                {QUESTION_TIME_WINDOW_SEC} segundos.
              </p>
            </div>

            <div className="rounded-lg border border-[#DCE3DE] dark:border-[#26352C] bg-[#FAFBF9] dark:bg-[#0E1712] p-4 space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#D97706] dark:text-[#FBBF24]">
                <Flame className="w-4 h-4" />
                <span>Multiplicador de racha</span>
              </div>
              <p className="text-xs text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
                Encadena respuestas correctas consecutivas para ganar{' '}
                <strong className="font-mono">+25 a +50 pts</strong> adicionales por pregunta.
              </p>
            </div>

            <div className="rounded-lg border border-[#DCE3DE] dark:border-[#26352C] bg-[#FAFBF9] dark:bg-[#0E1712] p-4 space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#00324D] dark:text-[#8CD0F2]">
                <Trophy className="w-4 h-4" />
                <span>Insignias y Podio</span>
              </div>
              <p className="text-xs text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
                Desbloquea hasta 5 insignias institucionales y compite en el podio en vivo de la
                Ficha {ficha.code}.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">
              10 retos sobre Identidad SENA, Símbolos, Derechos, Deberes, Faltas y Etapa Productiva.
            </p>
            <button
              type="button"
              onClick={handleStartChallenge}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] rounded-lg transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Comenzar reto gamificado</span>
            </button>
          </div>
        </section>

        <GamifiedPodium
          entries={leaderboard}
          currentParticipantId={profile.participantId}
          fichaCode={ficha.code}
        />
      </div>
    );
  }

  // PLAYING STEP-BY-STEP QUESTION
  const activeQuestion = QUIZ_QUESTIONS[currentIdx];
  const progressPct = Math.round(((currentIdx + (selectedChoice !== null ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100);
  const timerPct = Math.round((secondsLeft / QUESTION_TIME_WINDOW_SEC) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* Live Gamification HUD */}
      <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#54645B] dark:text-[#A6B5AC]">
            <span className="font-mono font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
              Reto {String(currentIdx + 1).padStart(2, '0')}/{QUIZ_QUESTIONS.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeQuestion.competencyLabel}</span>
          </div>

          <div className="flex items-center gap-4 font-mono tabular-nums">
            <span className="inline-flex items-center gap-1 font-semibold text-[#D97706] dark:text-[#FBBF24]">
              <Flame className="w-3.5 h-3.5" />
              <span>Racha {liveStreak}x</span>
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-[#2A7D00] dark:text-[#57D121]">
              <Trophy className="w-3.5 h-3.5" />
              <span>{livePoints} pts</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                secondsLeft <= 7
                  ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                  : 'text-[#0F1A14] dark:text-[#EDF2EE]'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              <span>{secondsLeft}s</span>
            </span>
          </div>
        </div>

        {/* Dual progress bar: overall challenge + speed bonus window */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-[#54645B] dark:text-[#A6B5AC]">
              <span>Progreso del reto</span>
              <span className="font-mono tabular-nums">{progressPct}%</span>
            </div>
            <div className="h-1.5 bg-[#EEF2EF] dark:bg-[#0E1712] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#2A7D00] dark:bg-[#57D121] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-[#54645B] dark:text-[#A6B5AC]">
              <span>Ventana bono velocidad</span>
              <span className="font-mono tabular-nums">{secondsLeft}s</span>
            </div>
            <div className="h-1.5 bg-[#EEF2EF] dark:bg-[#0E1712] rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  secondsLeft <= 7
                    ? 'bg-[#DC2626] dark:bg-[#F87171]'
                    : 'bg-[#00324D] dark:bg-[#5BA8D6]'
                }`}
                style={{ width: `${timerPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Active Question Card */}
      <section className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#54645B] dark:text-[#A6B5AC]">
          <span>{activeQuestion.articleRef}</span>
          <span>Ficha {ficha.code}</span>
        </div>

        <h2 className="text-lg sm:text-xl font-bold text-[#0F1A14] dark:text-[#EDF2EE] leading-snug">
          {activeQuestion.prompt}
        </h2>

        <div className="space-y-2.5">
          {activeQuestion.options.map((opt, optIdx) => {
            const isSelected = selectedChoice === optIdx;
            const isCorrect = optIdx === activeQuestion.correctIndex;
            const locked = selectedChoice !== null;

            let styleClass =
              'border-[#DCE3DE] dark:border-[#26352C] bg-white dark:bg-[#16221B] hover:bg-[#F7F9F7] dark:hover:bg-[#1C2B22] text-[#2E3B33] dark:text-[#D5E0D9] cursor-pointer';

            if (locked) {
              if (isCorrect) {
                styleClass =
                  'border-[#2A7D00] dark:border-[#57D121] bg-[#EDF7E8] dark:bg-[#172D14] text-[#0F1A14] dark:text-[#EDF2EE] cursor-default';
              } else if (isSelected && !isCorrect) {
                styleClass =
                  'border-[#DC2626] dark:border-[#F87171] bg-[#FEF2F2] dark:bg-[#2C1414] text-[#991B1B] dark:text-[#FECACA] cursor-default';
              } else {
                styleClass =
                  'border-[#DCE3DE] dark:border-[#26352C] bg-[#FAFBF9] dark:bg-[#0E1712] text-[#738279] dark:text-[#7E8F85] opacity-75 cursor-default';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                disabled={locked}
                onClick={() => handleAnswerQuestion(optIdx)}
                className={`w-full text-left flex items-start gap-3.5 p-4 rounded-lg border transition-colors ${styleClass}`}
              >
                <span className="font-mono font-bold text-xs mt-0.5 shrink-0 w-5">
                  {LETTERS[optIdx]}
                </span>
                <span className="text-sm leading-relaxed flex-1">{opt}</span>
              </button>
            );
          })}
        </div>

        {/* Immediate Feedback Panel */}
        {selectedChoice !== null && lastGain && (
          <div
            className={`rounded-lg border p-5 space-y-3 ${
              lastGain.correct
                ? 'border-[#B7DFAA] dark:border-[#2D5E29] bg-[#F3F9F0] dark:bg-[#142613]'
                : 'border-[#F4C7A6] dark:border-[#7C441D] bg-[#FEF7F2] dark:bg-[#291B10]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                  lastGain.correct
                    ? 'text-[#1D5700] dark:text-[#98EC73]'
                    : 'text-[#92400E] dark:text-[#FDE68A]'
                }`}
              >
                {lastGain.correct ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>¡Respuesta correcta!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" />
                    <span>Por reforzar · Racha reiniciada</span>
                  </>
                )}
              </span>

              {lastGain.correct && (
                <span className="text-xs font-mono tabular-nums font-semibold text-[#1D5700] dark:text-[#98EC73]">
                  +{lastGain.base} base
                  {lastGain.speed > 0 ? ` + ${lastGain.speed} velocidad` : ''}
                  {lastGain.streak > 0 ? ` + ${lastGain.streak} racha` : ''}
                </span>
              )}
            </div>

            <p className="text-sm text-[#1E2923] dark:text-[#D9E5DD] leading-relaxed">
              {activeQuestion.explanation}
            </p>

            {submitError && (
              <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]" role="alert">
                {submitError}
              </p>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleAdvanceQuestion()}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Guardando resultado en Firebase...'
                  : currentIdx + 1 < QUIZ_QUESTIONS.length
                  ? 'Siguiente reto'
                  : 'Finalizar y ver podio'}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
