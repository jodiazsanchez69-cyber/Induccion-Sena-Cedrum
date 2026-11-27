import React, { useState } from 'react';
import {
  ArrowRight,
  Compass,
  Eye,
  EyeOff,
  GraduationCap,
  LogIn,
  Moon,
  Play,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { SenaLogo } from './SenaLogo.tsx';
import { TutorialVideoModal } from './TutorialVideoModal.tsx';
import type { UserRole } from '../types/session.ts';

interface LandingGateProps {
  initialRole?: UserRole;
  defaultFichaCode: string;
  defaultName: string;
  defaultDocumentId: string;
  isDark: boolean;
  onToggleTheme: () => void;
  onEnterAsApprentice: (params: {
    fichaCode: string;
    name: string;
    documentId: string;
  }) => Promise<void>;
  onLoginInstructorCredentials: (username: string, password: string) => Promise<void>;
  onSignInInstructorGoogle: () => Promise<void>;
}

const HERO_IMG = '/src/assets/images/hero_sena_campus_1795551748108.jpg';

const PLATFORM_CAPABILITIES = [
  {
    index: '01.',
    title: 'Identidad e Himno SENA',
    roleScope: 'Aprendiz · Instructor',
    description:
      'Símbolos institucionales, valores de integridad, Formación Profesional Integral y videos oficiales.',
  },
  {
    index: '02.',
    title: 'Simulador Acuerdo 009 de 2024',
    roleScope: 'Aprendiz · Instructor',
    description:
      '14 casos prácticos organizados en los 5 capítulos del Reglamento con análisis normativo paso a paso.',
  },
  {
    index: '03.',
    title: 'Sensibilización en Vivo',
    roleScope: 'Participación · Moderación',
    description:
      'Votación en tiempo real sobre dilemas éticos, muro de compromisos y control de sala para el instructor.',
  },
  {
    index: '04.',
    title: 'Evaluación y Panel Analítico',
    roleScope: 'Evaluación · Gestión de Fichas',
    description:
      'Cuestionario gamificado para aprendices y seguimiento de fichas, registros y exportación CSV para instructores.',
  },
];

export const LandingGate: React.FC<LandingGateProps> = ({
  initialRole = 'aprendiz',
  defaultFichaCode,
  defaultName,
  defaultDocumentId,
  isDark,
  onToggleTheme,
  onEnterAsApprentice,
  onLoginInstructorCredentials,
  onSignInInstructorGoogle,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);

  // Aprendiz form state
  const [name, setName] = useState(defaultName);
  const [documentId, setDocumentId] = useState(defaultDocumentId);
  const [fichaCode, setFichaCode] = useState(defaultFichaCode || '2945102');

  // Instructor form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMsg(null);
  };

  const handleApprenticeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onEnterAsApprentice({
        fichaCode,
        name,
        documentId,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Verifica tus datos básicos de identificación y el número de Ficha.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleInstructorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onLoginInstructorCredentials(username, password);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Usuario o contraseña incorrectos.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F7] dark:bg-[#0B120E] text-[#0F1A14] dark:text-[#EDF2EE] transition-colors duration-300">
      {/* Top Navigation Contract: Brand — Concise Anchors — Theme Action */}
      <header className="sticky top-0 z-30 bg-[#F7F8F7]/95 dark:bg-[#0B120E]/95 backdrop-blur-sm border-b border-[#DCE3DE] dark:border-[#223027]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#acceso"
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0F1A14] dark:text-[#EDF2EE] whitespace-nowrap shrink-0 font-[var(--font-display)]"
          >
            <SenaLogo className="w-7 h-7 shrink-0" />
            <span>Inducción SENA</span>
          </a>

          <nav
            aria-label="Secciones de bienvenida"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4A5950] dark:text-[#A6B5AC]"
          >
            <a
              href="#acceso"
              className="hover:text-[#0F1A14] dark:hover:text-[#EDF2EE] transition-colors whitespace-nowrap shrink-0"
            >
              Ingreso por rol
            </a>
            <a
              href="#modulos"
              className="hover:text-[#0F1A14] dark:hover:text-[#EDF2EE] transition-colors whitespace-nowrap shrink-0"
            >
              Módulos de formación
            </a>
            <button
              type="button"
              onClick={() => setTutorialOpen(true)}
              className="inline-flex items-center gap-1.5 hover:text-[#2A7D00] dark:hover:text-[#57D121] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Video tutorial</span>
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              aria-pressed={isDark}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#DCE3DE] dark:border-[#2C3D32] bg-white dark:bg-[#131D17] text-[#1E2923] dark:text-[#EDF2EE] hover:bg-[#EEF2EF] dark:hover:bg-[#1B2920] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#FACC15]" />
                  <span>Modo claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#00324D]" />
                  <span>Modo oscuro</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="acceso" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10 lg:py-12 space-y-14">
        {/* Hero Split: Value Proposition + Role Access Portal */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Editorial SENA Proposition & Visual */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#2A7D00] dark:text-[#57D121]">
                <span>Servicio Nacional de Aprendizaje · SENA</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#4A5950] dark:text-[#A6B5AC]">
                  Acuerdo 009 de 2024
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-bold tracking-tight text-[#0F1A14] dark:text-[#EDF2EE] leading-[1.1]">
                Identidad Institucional y Reglamento del Aprendiz
              </h1>

              <p className="text-sm sm:text-base text-[#425249] dark:text-[#B9C7BF] leading-relaxed max-w-xl">
                Selecciona tu rol para ingresar al entorno que te corresponde. Los aprendices
                registran sus datos básicos y número de ficha para acceder a identidad, casos
                prácticos y evaluación; los instructores validan sus credenciales para administrar
                fichas, moderar en vivo y revisar resultados.
              </p>
            </div>

            <div className="relative rounded-xl overflow-hidden border border-[#DCE3DE] dark:border-[#26352C] bg-[#E8EEEA] dark:bg-[#131D17] min-h-[260px] flex-1">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMG}
                  alt="Aprendices del SENA colaborando en un ambiente técnico de formación"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover min-h-[260px] max-h-[360px]"
                />
              ) : (
                <div className="w-full h-full min-h-[260px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EAF2EC] to-[#DCE6DF] dark:from-[#131D17] dark:to-[#1B2920]">
                  <Compass className="w-10 h-10 text-[#2A7D00] dark:text-[#57D121] mb-3" />
                  <p className="text-sm font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                    Formación Profesional Integral SENA
                  </p>
                  <p className="text-xs text-[#4A5950] dark:text-[#A6B5AC] mt-1">
                    Saber · Saber Hacer · Saber Ser
                  </p>
                </div>
              )}

              {/* Measured bottom contrast scrim with floating tutorial video trigger */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="space-y-0.5 text-white min-w-0">
                  <p className="text-[11px] font-medium text-[#A3F084]">
                    Tutorial previo para aprendices
                  </p>
                  <p className="text-sm font-bold leading-snug">
                    Aprende cómo ingresar y navegar en la plataforma
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTutorialOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Ver video tutorial</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Role Selection & Authentication Card */}
          <div className="lg:col-span-6 bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#54645B] dark:text-[#A6B5AC]">
                  Acceso a la plataforma
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
                  Selecciona tu rol para continuar
                </h2>
              </div>

              {/* Role Selector Buttons */}
              <div
                role="radiogroup"
                aria-label="Selección de rol"
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedRole === 'aprendiz'}
                  onClick={() => handleSelectRole('aprendiz')}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 bg-[#2A7D00] hover:bg-[#236900] text-white ${
                    selectedRole === 'aprendiz'
                      ? 'border-[#143D00] dark:border-[#98EC73] ring-2 ring-[#2A7D00] dark:ring-[#57D121] ring-offset-2 ring-offset-white dark:ring-offset-[#131D17]'
                      : 'border-[#236900] opacity-85 hover:opacity-100'
                  }`}
                >
                  <GraduationCap className="w-5 h-5 mt-0.5 shrink-0 text-white" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white">Aprendiz SENA</p>
                    <p className="text-xs text-white/90 mt-0.5">
                      Identificación básica y número de ficha
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedRole === 'instructor'}
                  onClick={() => handleSelectRole('instructor')}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 bg-[#2A7D00] hover:bg-[#236900] text-white ${
                    selectedRole === 'instructor'
                      ? 'border-[#143D00] dark:border-[#98EC73] ring-2 ring-[#2A7D00] dark:ring-[#57D121] ring-offset-2 ring-offset-white dark:ring-offset-[#131D17]'
                      : 'border-[#236900] opacity-85 hover:opacity-100'
                  }`}
                >
                  <ShieldCheck className="w-5 h-5 mt-0.5 shrink-0 text-white" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white">Instructor SENA</p>
                    <p className="text-xs text-white/90 mt-0.5">
                      Ingreso con usuario y contraseña
                    </p>
                  </div>
                </button>
              </div>

              {/* Conditional Role Form */}
              {selectedRole === 'aprendiz' ? (
                <form onSubmit={handleApprenticeSubmit} className="space-y-4 pt-2 border-t border-[#E6ECE8] dark:border-[#223027]">
                  <div className="space-y-2">
                    <p className="text-xs text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
                      Ingresa tus datos básicos de identificación y el número de ficha asignado por tu
                      instructor para acceder a las actividades de inducción.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTutorialOpen(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2A7D00] dark:text-[#57D121] hover:underline cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Ver video tutorial en ventana flotante antes de ingresar</span>
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="landing-aprendiz-name"
                      className="block text-xs font-semibold text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
                    >
                      Nombre completo *
                    </label>
                    <input
                      id="landing-aprendiz-name"
                      type="text"
                      required
                      minLength={2}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ej. Laura Camila Gómez"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="landing-aprendiz-doc"
                        className="block text-xs font-semibold text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
                      >
                        Número de documento *
                      </label>
                      <input
                        id="landing-aprendiz-doc"
                        type="text"
                        required
                        minLength={4}
                        value={documentId}
                        onChange={(e) => setDocumentId(e.target.value)}
                        placeholder="CC / TI / CE"
                        className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="landing-aprendiz-ficha"
                        className="block text-xs font-semibold text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
                      >
                        Número de Ficha *
                      </label>
                      <input
                        id="landing-aprendiz-ficha"
                        type="text"
                        required
                        minLength={2}
                        maxLength={32}
                        value={fichaCode}
                        onChange={(e) => setFichaCode(e.target.value)}
                        placeholder="Ej. 2945102"
                        className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                      />
                    </div>
                  </div>

                  {errorMsg && (
                    <p
                      className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#2C1414] border border-[#FECACA] dark:border-[#7F1D1D] rounded-lg px-3 py-2"
                      role="alert"
                    >
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                  >
                    <span>{submitting ? 'Validando datos...' : 'Ingresar como Aprendiz'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleInstructorSubmit} className="space-y-4 pt-2 border-t border-[#E6ECE8] dark:border-[#223027]">
                  <p className="text-xs text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
                    Ingresa con tu usuario y contraseña de instructor para gestionar tus fichas,
                    dirigir la sensibilización en vivo y consultar los resultados del grupo.
                  </p>

                  <div>
                    <label
                      htmlFor="landing-instructor-user"
                      className="block text-xs font-semibold text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
                    >
                      Usuario *
                    </label>
                    <input
                      id="landing-instructor-user"
                      type="text"
                      required
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Ingresa tu usuario"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="landing-instructor-pass"
                      className="block text-xs font-semibold text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
                    >
                      Contraseña *
                    </label>
                    <div className="relative">
                      <input
                        id="landing-instructor-pass"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Ingresa tu contraseña"
                        className="w-full px-3.5 py-2.5 pr-10 text-sm border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                        className="absolute inset-y-0 right-0 px-3 flex items-center text-[#54645B] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE] cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {errorMsg && (
                    <p
                      className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#2C1414] border border-[#FECACA] dark:border-[#7F1D1D] rounded-lg px-3 py-2"
                      role="alert"
                    >
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#00324D] hover:bg-[#00263B] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                  >
                    <span>{submitting ? 'Verificando acceso...' : 'Ingresar como Instructor'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="pt-2 border-t border-[#E6ECE8] dark:border-[#223027] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
                    <span className="text-[#54645B] dark:text-[#A6B5AC]">
                      ¿Sincronización en la nube Firebase?
                    </span>
                    <button
                      type="button"
                      onClick={() => void onSignInInstructorGoogle()}
                      className="inline-flex items-center gap-1.5 font-semibold text-[#00324D] dark:text-[#9CD4F0] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Ingresar con Google</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* Below-Fold Overview Strip */}
        <section id="modulos" className="border-t border-[#DCE3DE] dark:border-[#26352C] pt-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
                Módulos disponibles según tu rol
              </h2>
              <p className="text-xs sm:text-sm text-[#425249] dark:text-[#B9C7BF] mt-0.5">
                Al validar tu ingreso, la plataforma habilita directamente las vistas y herramientas
                de tu perfil.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PLATFORM_CAPABILITIES.map((cap) => (
              <div
                key={cap.index}
                className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#54645B] dark:text-[#A6B5AC]">
                  <span className="font-mono font-semibold text-[#2A7D00] dark:text-[#57D121] tabular-nums">
                    {cap.index}
                  </span>
                  <span>{cap.roleScope}</span>
                </div>
                <h3 className="text-base font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
                  {cap.title}
                </h3>
                <p className="text-xs text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
                  {cap.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#DCE3DE] dark:border-[#223027] bg-white dark:bg-[#111A15] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#54645B] dark:text-[#A6B5AC]">
          <div className="flex items-center gap-2.5">
            <SenaLogo className="w-5 h-5 shrink-0" />
            <p>
              Inducción SENA · Acceso diferenciado para Aprendices e Instructores
            </p>
          </div>
          <span>Servicio Nacional de Aprendizaje · Colombia</span>
        </div>
      </footer>

      <TutorialVideoModal isOpen={tutorialOpen} onClose={() => setTutorialOpen(false)} />
    </div>
  );
};
