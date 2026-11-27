import { useEffect, useRef, useState } from 'react';
import { Header, type AppSection } from './components/Header.tsx';
import { LandingGate } from './components/LandingGate.tsx';
import { SenaLogo } from './components/SenaLogo.tsx';
import { IdentityModule } from './components/IdentityModule.tsx';
import { RegulationSimulator } from './components/RegulationSimulator.tsx';
import { LiveSensitization } from './components/LiveSensitization.tsx';
import { EvaluationModule } from './components/EvaluationModule.tsx';
import { InstructorDashboard } from './components/InstructorDashboard.tsx';
import { SessionModal } from './components/SessionModal.tsx';
import { useFirestoreFicha } from './hooks/useFirestoreFicha.ts';
import { DEFAULT_HIMNO_VIDEO_URL, DEFAULT_INSTITUTIONAL_VIDEO_URL } from './utils/youtube.ts';

const THEME_STORAGE_KEY = 'sena_induccion_theme_v1';

function getInitialDarkTheme(): boolean {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // ignore
  }
  return false;
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('identidad');
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [sessionModalTab, setSessionModalTab] = useState<'aprendiz' | 'instructor'>('aprendiz');
  const [focusNewFicha, setFocusNewFicha] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(getInitialDarkTheme);
  const [isBlurAnimating, setIsBlurAnimating] = useState<boolean>(false);
  const blurTimerRef = useRef<number | null>(null);

  const {
    profile,
    enteredRole,
    isInstructorSession,
    authUser,
    ficha,
    fichaStatus,
    isOwnerInstructor,
    instructorFichas,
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
    setLastEvalResult,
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
  } = useFirestoreFicha();

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    return () => {
      if (blurTimerRef.current) {
        window.clearTimeout(blurTimerRef.current);
      }
    };
  }, []);

  // Automatically direct validated users to their role's home workspace
  useEffect(() => {
    if (enteredRole === 'instructor') {
      setActiveSection('instructor');
    } else if (enteredRole === 'aprendiz') {
      setActiveSection((prev) => (prev === 'instructor' ? 'identidad' : prev));
    }
  }, [enteredRole]);

  const handleToggleTheme = () => {
    if (blurTimerRef.current) {
      window.clearTimeout(blurTimerRef.current);
    }
    setIsBlurAnimating(false);
    window.requestAnimationFrame(() => {
      setIsBlurAnimating(true);
      setIsDark((prev) => !prev);
      blurTimerRef.current = window.setTimeout(() => {
        setIsBlurAnimating(false);
      }, 440);
    });
  };

  const openSessionModal = (
    tab: 'aprendiz' | 'instructor' = enteredRole === 'instructor' ? 'instructor' : 'aprendiz',
    focusCreate = false
  ) => {
    const safeTab = enteredRole === 'instructor' ? tab : 'aprendiz';
    setSessionModalTab(safeTab);
    setFocusNewFicha(focusCreate && enteredRole === 'instructor');
    setSessionModalOpen(true);
  };

  const handleNavigate = (section: AppSection) => {
    if (enteredRole === 'aprendiz' && section === 'instructor') {
      setActiveSection('identidad');
      return;
    }
    setActiveSection(section);
  };

  // Landing Gate before role entry/validation
  if (!enteredRole) {
    return (
      <div className={isBlurAnimating ? 'theme-blur-active' : ''}>
        <LandingGate
          initialRole={profile.role}
          defaultFichaCode={profile.sessionCode}
          defaultName={profile.name}
          defaultDocumentId={profile.documentId}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onEnterAsApprentice={enterAsApprentice}
          onLoginInstructorCredentials={loginInstructorCredentials}
          onSignInInstructorGoogle={signInInstructor}
        />
      </div>
    );
  }

  const displayName =
    enteredRole === 'instructor'
      ? authUser?.displayName || profile.name || 'Instructor SENA'
      : profile.name || 'Aprendiz SENA';

  const isApprenticeCheckedIn =
    enteredRole === 'aprendiz' && Boolean(ficha && profile.checkedInFicha === ficha.code);

  const roleQuickOptions: Array<{ id: AppSection; label: string }> =
    enteredRole === 'instructor'
      ? [
          { id: 'instructor', label: 'Panel Instructor' },
          { id: 'envivo', label: 'Moderar En Vivo' },
          { id: 'identidad', label: 'Identidad y Videos' },
          { id: 'reglamento', label: 'Casos del Reglamento' },
          { id: 'evaluacion', label: 'Evaluación y Podio' },
        ]
      : [
          { id: 'identidad', label: 'Identidad y Videos' },
          { id: 'reglamento', label: 'Casos del Reglamento' },
          { id: 'envivo', label: 'Sensibilización en Vivo' },
          { id: 'evaluacion', label: 'Evaluación Gamificada' },
        ];

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#F7F8F7] dark:bg-[#0B120E] text-[#0F1A14] dark:text-[#EDF2EE] transition-colors duration-300 ${
        isBlurAnimating ? 'theme-blur-active' : ''
      }`}
    >
      <Header
        enteredRole={enteredRole}
        activeSection={activeSection}
        onNavigate={handleNavigate}
        sessionCode={profile.sessionCode}
        onOpenSessionModal={() => openSessionModal()}
        onOpenNewFicha={() => openSessionModal('instructor', true)}
        onExitRole={() => void exitRoleSession()}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />

      {/* Role-scoped session & options strip */}
      <div className="border-b border-[#E6ECE8] dark:border-[#1E2A23] bg-white dark:bg-[#111A15] transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-[#4A5950] dark:text-[#A6B5AC]">
            <span>
              {enteredRole === 'instructor' ? 'Instructor:' : 'Aprendiz:'}{' '}
              <strong className="font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                {displayName}
              </strong>
            </span>
            {enteredRole === 'aprendiz' && profile.documentId && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono">Doc. {profile.documentId}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-[#2A7D00] dark:text-[#57D121]">
              Ficha {profile.sessionCode}
            </span>
            <span aria-hidden="true">·</span>
            <span>{ficha?.programName || 'Formación Profesional Integral'}</span>
            {enteredRole === 'aprendiz' && !isApprenticeCheckedIn && ficha && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => openSessionModal('aprendiz', false)}
                  className="font-semibold text-[#2A7D00] dark:text-[#57D121] hover:underline cursor-pointer"
                >
                  Sincronizar asistencia en Ficha
                </button>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {roleQuickOptions.map((opt) => {
              const active = activeSection === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleNavigate(opt.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? enteredRole === 'instructor'
                        ? 'bg-[#EAF2F6] dark:bg-[#122634] text-[#00324D] dark:text-[#9CD4F0] font-semibold'
                        : 'bg-[#EDF7E8] dark:bg-[#172816] text-[#1D5700] dark:text-[#98EC73] font-semibold'
                      : 'text-[#54645B] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE] hover:bg-[#F2F5F3] dark:hover:bg-[#18241C]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {actionError && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-4">
          <div
            role="alert"
            className="rounded-lg border border-[#F4C7A6] dark:border-[#7C2D12] bg-[#FEF7F2] dark:bg-[#2A150B] px-4 py-2.5 text-xs text-[#92400E] dark:text-[#FDBA74]"
          >
            {actionError}
          </div>
        </div>
      )}

      <main id="inicio" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-8">
        {activeSection === 'identidad' && (
          <IdentityModule
            sessionCode={profile.sessionCode}
            programName={ficha?.programName || 'Formación Profesional Integral'}
            himnoVideoUrl={ficha?.himnoVideoUrl || DEFAULT_HIMNO_VIDEO_URL}
            institutionalVideoUrl={ficha?.institutionalVideoUrl || DEFAULT_INSTITUTIONAL_VIDEO_URL}
            isOwnerInstructor={isOwnerInstructor}
            onSaveVideos={updateFichaVideos}
            onNavigate={handleNavigate}
            onOpenSessionModal={() => openSessionModal()}
          />
        )}

        {activeSection === 'reglamento' && (
          <RegulationSimulator
            completedIds={localSimulatorIds}
            onCompleteCase={(caseId) => void reportSimulatorCase(caseId)}
            onGoToLive={() => handleNavigate('envivo')}
          />
        )}

        {activeSection === 'envivo' && (
          <LiveSensitization
            ficha={ficha}
            fichaStatus={fichaStatus}
            profile={profile}
            isOwnerInstructor={isOwnerInstructor}
            votes={votes}
            reflections={reflections}
            onOpenSessionModal={() => openSessionModal()}
            onCastVote={castVote}
            onSubmitReflection={submitReflection}
            onSetDilemma={setActiveDilemma}
            onRevealCriterion={revealCriterion}
            onResetDilemma={resetDilemmaVotes}
            onSetPulse={setPulsePrompt}
          />
        )}

        {activeSection === 'evaluacion' && (
          <EvaluationModule
            ficha={ficha}
            fichaStatus={fichaStatus}
            profile={profile}
            leaderboard={leaderboard}
            lastEvalResult={lastEvalResult}
            onClearLastResult={() => setLastEvalResult(null)}
            onRegisterApprentice={registerApprenticeCheckin}
            onSubmitEvaluation={submitGamifiedEvaluation}
            onOpenSessionModal={() => openSessionModal('aprendiz', false)}
            onGoToInstructor={() => handleNavigate(enteredRole === 'instructor' ? 'instructor' : 'identidad')}
          />
        )}

        {activeSection === 'instructor' && enteredRole === 'instructor' && (
          <InstructorDashboard
            authUser={authUser}
            isInstructorSession={isInstructorSession}
            isOwnerInstructor={isOwnerInstructor}
            ficha={ficha}
            fichaStatus={fichaStatus}
            instructorFichas={instructorFichas}
            checkins={checkins}
            aprendices={aprendices}
            registrosEntrada={registrosEntrada}
            evaluations={evaluations}
            leaderboard={leaderboard}
            profile={profile}
            onSignInInstructor={signInInstructor}
            onSwitchFicha={switchFicha}
            onToggleFichaStatus={toggleFichaStatus}
            onToggleEvalOpen={toggleEvaluationOpen}
            onUpdateVideos={updateFichaVideos}
            onOpenSessionModal={() => openSessionModal('instructor', true)}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <footer className="border-t border-[#DCE3DE] dark:border-[#223027] bg-white dark:bg-[#111A15] mt-auto transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#54645B] dark:text-[#A6B5AC]">
          <div className="flex items-center gap-2.5">
            <SenaLogo className="w-5 h-5 shrink-0" />
            <p>
              Inducción SENA · Herramienta de apropiación del Reglamento del Aprendiz e Identidad
              Institucional
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('identidad')}
              className="hover:text-[#0F1A14] dark:hover:text-[#EDF2EE] cursor-pointer"
            >
              Identidad
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('reglamento')}
              className="hover:text-[#0F1A14] dark:hover:text-[#EDF2EE] cursor-pointer"
            >
              Reglamento
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('envivo')}
              className="hover:text-[#0F1A14] dark:hover:text-[#EDF2EE] cursor-pointer"
            >
              Sensibilización en Vivo
            </button>
          </div>
        </div>
      </footer>

      <SessionModal
        isOpen={sessionModalOpen}
        onClose={() => {
          setSessionModalOpen(false);
          setFocusNewFicha(false);
        }}
        enteredRole={enteredRole}
        isInstructorSession={isInstructorSession}
        initialTab={sessionModalTab}
        focusNewFicha={focusNewFicha}
        profile={profile}
        authUser={authUser}
        instructorFichas={instructorFichas}
        onSignInInstructor={signInInstructor}
        onSignOutInstructor={signOutInstructor}
        onSwitchFicha={switchFicha}
        onRegisterApprentice={registerApprenticeCheckin}
        onCreateFicha={createOrUpdateFicha}
      />
    </div>
  );
}
