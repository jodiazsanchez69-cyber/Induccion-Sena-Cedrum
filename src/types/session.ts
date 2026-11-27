export type UserRole = 'instructor' | 'aprendiz';

export type CompetencyKey =
  | 'identidad'
  | 'simbolos'
  | 'derechos_deberes'
  | 'faltas_proceso'
  | 'etapa_productiva';

export type BadgeId =
  | 'identidad_sena'
  | 'guardian_reglamento'
  | 'mente_agil'
  | 'racha_imparable'
  | 'excelencia_fpi';

export interface FichaRecord {
  code: string;
  programName: string;
  centerName: string;
  instructorUid: string;
  instructorName: string;
  status: 'active' | 'archived';
  activeDilemmaId: string;
  criterionRevealed: boolean;
  pulsePrompt: string;
  evaluationOpen: boolean;
  himnoVideoUrl: string;
  institutionalVideoUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApprenticeCheckin {
  participantId: string;
  fichaCode: string;
  instructorUid: string;
  name: string;
  documentId: string;
  completedSimulatorIds: string[];
  enteredAt: string;
  lastActiveAt: string;
}

export interface AprendizRecord {
  aprendizId: string;
  fichaId: string;
  instructorUid: string;
  nombre: string;
  documento: string;
  completedSimulatorIds: string[];
  createdAt: string;
  lastAccessAt: string;
}

export interface RegistroEntradaRecord {
  registroId: string;
  aprendizId: string;
  fichaId: string;
  instructorUid: string;
  nombre: string;
  documento: string;
  origin: 'modal' | 'evaluacion' | 'enlace_ficha';
  enteredAt: string;
}

export interface EvaluationAttempt {
  attemptId: string;
  participantId: string;
  fichaCode: string;
  instructorUid: string;
  name: string;
  documentId: string;
  answers: number[];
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
  submittedAt: string;
}

export interface LeaderboardEntry {
  participantId: string;
  fichaCode: string;
  instructorUid: string;
  displayName: string;
  totalPoints: number;
  percentage: number;
  score: number;
  maxStreak: number;
  badges: BadgeId[];
  durationSec: number;
  submittedAt: string;
}

export interface LiveVoteRecord {
  id: string;
  participantId: string;
  fichaCode: string;
  dilemmaId: string;
  displayName: string;
  optionIndex: number;
  votedAt: string;
}

export interface LiveReflection {
  id: string;
  participantId: string;
  fichaCode: string;
  displayName: string;
  axis: string;
  text: string;
  createdAt: string;
}

export interface ParticipantInfo {
  participantId: string;
  name: string;
  documentId: string;
  role: UserRole;
  connectedAt: string;
  online: boolean;
  completedSimulatorIds: string[];
}

export interface FichaSession {
  code: string;
  programName: string;
  centerName: string;
  instructorName: string;
  createdAt: string;
  activeDilemmaId: string | null;
  criterionRevealed: boolean;
  pulseActive: boolean;
  pulsePrompt: string;
  evaluationOpen: boolean;
  votesByDilemma: Record<string, Record<string, { participantId: string; name: string; optionIndex: number; votedAt: string }>>;
  reflections: Array<{ id: string; participantId: string; name: string; axis: string; text: string; createdAt: string }>;
  evaluations: Array<{
    id: string;
    participantId: string;
    name: string;
    documentId: string;
    answers: number[];
    score: number;
    totalQuestions: number;
    percentage: number;
    competencyBreakdown: Record<CompetencyKey, { correct: number; total: number }>;
    durationSec: number;
    submittedAt: string;
  }>;
  participants: Record<string, ParticipantInfo>;
}

export type ClientWsMessage =
  | {
      type: 'JOIN_SESSION';
      sessionCode: string;
      participantId: string;
      name: string;
      documentId: string;
      role: UserRole;
    }
  | {
      type: 'INSTRUCTOR_SET_DILEMMA';
      sessionCode: string;
      dilemmaId: string | null;
    }
  | {
      type: 'INSTRUCTOR_REVEAL_CRITERION';
      sessionCode: string;
      revealed: boolean;
    }
  | {
      type: 'INSTRUCTOR_RESET_DILEMMA';
      sessionCode: string;
      dilemmaId: string;
    }
  | {
      type: 'INSTRUCTOR_SET_PULSE';
      sessionCode: string;
      active: boolean;
      prompt: string;
    }
  | {
      type: 'INSTRUCTOR_TOGGLE_EVAL';
      sessionCode: string;
      open: boolean;
    }
  | {
      type: 'APPRENTICE_VOTE';
      sessionCode: string;
      dilemmaId: string;
      participantId: string;
      name: string;
      optionIndex: number;
    }
  | {
      type: 'APPRENTICE_REFLECTION';
      sessionCode: string;
      participantId: string;
      name: string;
      axis: string;
      text: string;
    }
  | {
      type: 'APPRENTICE_SIMULATOR_PROGRESS';
      sessionCode: string;
      participantId: string;
      name: string;
      completedCaseIds: string[];
    }
  | {
      type: 'APPRENTICE_SUBMIT_EVAL';
      sessionCode: string;
      participantId: string;
      name: string;
      documentId: string;
      answers: number[];
      durationSec: number;
    };

export type ServerWsMessage =
  | {
      type: 'SESSION_STATE';
      session: FichaSession;
    }
  | {
      type: 'EVAL_SUBMITTED';
      attempt: FichaSession['evaluations'][number];
    }
  | {
      type: 'ERROR';
      message: string;
    };
