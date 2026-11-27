import { QUIZ_QUESTIONS } from '../data/senaContent.ts';
import type { BadgeId, CompetencyKey } from '../types/session.ts';

export interface BadgeDefinition {
  id: BadgeId;
  title: string;
  description: string;
  criteriaLabel: string;
}

export const BADGE_DEFINITIONS: Record<BadgeId, BadgeDefinition> = {
  identidad_sena: {
    id: 'identidad_sena',
    title: 'Identidad SENA',
    description: 'Dominio total en Misión, FPI, Símbolos y Valores Institucionales.',
    criteriaLabel: '100% en Identidad y Símbolos',
  },
  guardian_reglamento: {
    id: 'guardian_reglamento',
    title: 'Guardián del Reglamento',
    description: 'Claridad plena sobre Derechos, Deberes, Faltas y Debido Proceso.',
    criteriaLabel: '100% en Ejes del Reglamento',
  },
  mente_agil: {
    id: 'mente_agil',
    title: 'Mente Ágil',
    description: 'Respuestas precisas con ritmo ágil por debajo de 12 segundos por reto.',
    criteriaLabel: 'Promedio ≤ 12s y ≥ 70% aciertos',
  },
  racha_imparable: {
    id: 'racha_imparable',
    title: 'Racha Imparable',
    description: 'Concentración sostenida encadenando cinco o más aciertos consecutivos.',
    criteriaLabel: 'Racha ≥ 5 aciertos seguidos',
  },
  excelencia_fpi: {
    id: 'excelencia_fpi',
    title: 'Excelencia FPI',
    description: 'Apropiación sobresaliente de la cultura y normativa SENA.',
    criteriaLabel: 'Puntaje ≥ 90% de aciertos',
  },
};

export interface GamifiedEvaluationCalculation {
  score: number;
  totalQuestions: number;
  percentage: number;
  basePoints: number;
  speedBonus: number;
  streakBonus: number;
  totalPoints: number;
  maxStreak: number;
  badges: BadgeId[];
  competencyBreakdown: Record<CompetencyKey, { correct: number; total: number }>;
  durationSec: number;
}

export const QUESTION_TIME_WINDOW_SEC = 30;

export function calculateGamifiedResult(
  answers: number[],
  questionTimesSec: number[]
): GamifiedEvaluationCalculation {
  const breakdown: Record<CompetencyKey, { correct: number; total: number }> = {
    identidad: { correct: 0, total: 0 },
    simbolos: { correct: 0, total: 0 },
    derechos_deberes: { correct: 0, total: 0 },
    faltas_proceso: { correct: 0, total: 0 },
    etapa_productiva: { correct: 0, total: 0 },
  };

  let score = 0;
  let basePoints = 0;
  let speedBonus = 0;
  let streakBonus = 0;
  let currentStreak = 0;
  let maxStreak = 0;
  let totalDuration = 0;

  QUIZ_QUESTIONS.forEach((q, idx) => {
    const qTime = Math.max(1, Math.min(720, Math.round(questionTimesSec[idx] ?? 15)));
    totalDuration += qTime;
    breakdown[q.competency].total += 1;

    if (answers[idx] === q.correctIndex) {
      score += 1;
      breakdown[q.competency].correct += 1;
      currentStreak += 1;
      if (currentStreak > maxStreak) {
        maxStreak = currentStreak;
      }

      basePoints += 100;
      const remaining = Math.max(0, QUESTION_TIME_WINDOW_SEC - qTime);
      speedBonus += Math.round((remaining / QUESTION_TIME_WINDOW_SEC) * 50);
      if (currentStreak >= 2) {
        streakBonus += Math.min(50, (currentStreak - 1) * 25);
      }
    } else {
      currentStreak = 0;
    }
  });

  const totalQuestions = QUIZ_QUESTIONS.length;
  const percentage = Math.round((score / totalQuestions) * 100);
  const totalPoints = basePoints + speedBonus + streakBonus;
  const avgSec = totalDuration / totalQuestions;

  const badges: BadgeId[] = [];
  if (
    breakdown.identidad.correct === breakdown.identidad.total &&
    breakdown.simbolos.correct === breakdown.simbolos.total
  ) {
    badges.push('identidad_sena');
  }
  if (
    breakdown.derechos_deberes.correct === breakdown.derechos_deberes.total &&
    breakdown.faltas_proceso.correct === breakdown.faltas_proceso.total
  ) {
    badges.push('guardian_reglamento');
  }
  if (avgSec <= 12 && percentage >= 70) {
    badges.push('mente_agil');
  }
  if (maxStreak >= 5) {
    badges.push('racha_imparable');
  }
  if (percentage >= 90) {
    badges.push('excelencia_fpi');
  }

  return {
    score,
    totalQuestions,
    percentage,
    basePoints,
    speedBonus,
    streakBonus,
    totalPoints,
    maxStreak,
    badges,
    competencyBreakdown: breakdown,
    durationSec: Math.max(5, totalDuration),
  };
}
