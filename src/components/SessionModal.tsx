import React, { useEffect, useRef, useState } from 'react';
import { LogIn, LogOut, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import { SenaLogo } from './SenaLogo.tsx';
import type { UserProfile } from '../hooks/useFirestoreFicha.ts';
import type { FichaRecord } from '../types/session.ts';
import { DEFAULT_HIMNO_VIDEO_URL, DEFAULT_INSTITUTIONAL_VIDEO_URL } from '../utils/youtube.ts';

interface SessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  enteredRole: 'aprendiz' | 'instructor';
  isInstructorSession: boolean;
  initialTab?: 'aprendiz' | 'instructor';
  focusNewFicha?: boolean;
  profile: UserProfile;
  authUser: User | null;
  instructorFichas: FichaRecord[];
  onSignInInstructor: () => Promise<void>;
  onSignOutInstructor: () => Promise<void>;
  onSwitchFicha: (code: string, role?: 'instructor' | 'aprendiz') => void;
  onRegisterApprentice: (params: {
    fichaCode: string;
    name: string;
    documentId: string;
  }) => Promise<void>;
  onCreateFicha: (payload: {
    code: string;
    programName: string;
    centerName: string;
    instructorName: string;
    himnoVideoUrl?: string;
    institutionalVideoUrl?: string;
  }) => Promise<string>;
}

export const SessionModal: React.FC<SessionModalProps> = ({
  isOpen,
  onClose,
  enteredRole,
  isInstructorSession,
  initialTab,
  focusNewFicha = false,
  profile,
  authUser,
  instructorFichas,
  onSignInInstructor,
  onSignOutInstructor,
  onSwitchFicha,
  onRegisterApprentice,
  onCreateFicha,
}) => {
  const [tab, setTab] = useState<'aprendiz' | 'instructor'>(
    initialTab ?? (profile.role === 'instructor' ? 'instructor' : 'aprendiz')
  );
  const newFichaInputRef = useRef<HTMLInputElement | null>(null);

  // Apprentice fast check-in state
  const [fichaCode, setFichaCode] = useState(profile.sessionCode);
  const [name, setName] = useState(profile.name);
  const [documentId, setDocumentId] = useState(profile.documentId);
  const [joining, setJoining] = useState(false);

  // Instructor create Ficha state
  const [newCode, setNewCode] = useState('');
  const [programName, setProgramName] = useState('Análisis y Desarrollo de Software');
  const [centerName, setCenterName] = useState('Centro de Gestión y Desarrollo Tecnológico');
  const [instructorName, setInstructorName] = useState(
    authUser?.displayName || profile.name || 'Instructor SENA'
  );
  const [institutionalVideoUrl, setInstitutionalVideoUrl] = useState(
    DEFAULT_INSTITUTIONAL_VIDEO_URL
  );
  const [himnoVideoUrl, setHimnoVideoUrl] = useState(DEFAULT_HIMNO_VIDEO_URL);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTab(initialTab ?? (profile.role === 'instructor' ? 'instructor' : 'aprendiz'));
    setFichaCode(profile.sessionCode);
    setName(profile.name);
    setDocumentId(profile.documentId);
    setInstructorName((prev) => prev || authUser?.displayName || profile.name || 'Instructor SENA');
    if (focusNewFicha) {
      setNewCode('');
      window.setTimeout(() => {
        newFichaInputRef.current?.focus();
      }, 60);
    }
    setErrorMsg(null);
  }, [
    isOpen,
    initialTab,
    focusNewFicha,
    profile.role,
    profile.sessionCode,
    profile.name,
    profile.documentId,
    authUser?.displayName,
  ]);

  if (!isOpen) return null;

  const handleApprenticeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoining(true);
    setErrorMsg(null);
    try {
      await onRegisterApprentice({
        fichaCode: fichaCode.trim().toUpperCase(),
        name,
        documentId,
      });
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No fue posible registrar tu ingreso en la Ficha.'
      );
    } finally {
      setJoining(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      await onCreateFicha({
        code: newCode,
        programName,
        centerName,
        instructorName: instructorName || authUser?.displayName || 'Instructor SENA',
        himnoVideoUrl,
        institutionalVideoUrl,
      });
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No fue posible crear la Ficha en la nube.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-modal-title"
    >
      <div className="w-full max-w-xl bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl shadow-xl overflow-hidden max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6ECE8] dark:border-[#223027]">
          <div className="flex items-center gap-3">
            <SenaLogo className="w-8 h-8 shrink-0" />
            <div>
              <h2
                id="session-modal-title"
                className="text-lg font-semibold text-[#0F1A14] dark:text-[#EDF2EE]"
              >
                Registro de Aprendices y Gestión de Fichas
              </h2>
              <p className="text-xs text-[#54645B] dark:text-[#A6B5AC] mt-0.5">
                Historial persistente en Firebase Firestore para múltiples grupos SENA.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="p-2 text-[#54645B] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE] rounded-lg hover:bg-[#F2F5F3] dark:hover:bg-[#1B2920] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {enteredRole === 'instructor' && (
          <div className="px-6 pt-4">
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#EEF2EF] dark:bg-[#0E1712] rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setTab('aprendiz');
                  setErrorMsg(null);
                }}
                className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'aprendiz'
                    ? 'bg-white dark:bg-[#1B2920] text-[#0F1A14] dark:text-[#EDF2EE] shadow-sm'
                    : 'text-[#54645B] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE]'
                }`}
              >
                Vista previa Aprendiz
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('instructor');
                  setErrorMsg(null);
                }}
                className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'instructor'
                    ? 'bg-white dark:bg-[#1B2920] text-[#0F1A14] dark:text-[#EDF2EE] shadow-sm'
                    : 'text-[#54645B] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE]'
                }`}
              >
                Instructor · Mis Fichas
              </button>
            </div>
          </div>
        )}

        {enteredRole === 'aprendiz' || tab === 'aprendiz' ? (
          <form onSubmit={handleApprenticeSubmit} className="p-6 space-y-4">
            <p className="text-xs text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
              Ingresa el código de tu Ficha, tu nombre y documento para registrar tu asistencia en la
              nube y participar en la sensibilización en vivo y la evaluación gamificada.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="join-ficha-code"
                  className="block text-xs font-semibold text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
                >
                  Código de Ficha *
                </label>
                <input
                  id="join-ficha-code"
                  type="text"
                  required
                  value={fichaCode}
                  onChange={(e) => setFichaCode(e.target.value)}
                  placeholder="Ej. 2945102"
                  className="w-full px-3 py-2 text-sm font-mono border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                />
              </div>
              <div>
                <label
                  htmlFor="join-doc"
                  className="block text-xs font-semibold text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
                >
                  Número de Documento *
                </label>
                <input
                  id="join-doc"
                  type="text"
                  required
                  minLength={4}
                  value={documentId}
                  onChange={(e) => setDocumentId(e.target.value)}
                  placeholder="CC / TI"
                  className="w-full px-3 py-2 text-sm font-mono border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="join-name"
                className="block text-xs font-semibold text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
              >
                Nombre completo *
              </label>
              <input
                id="join-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Laura Camila Gómez"
                className="w-full px-3 py-2 text-sm border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
              />
            </div>

            {errorMsg && (
              <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]" role="alert">
                {errorMsg}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-[#4A5950] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={joining}
                className="px-5 py-2 text-sm font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {joining ? 'Registrando ingreso...' : 'Registrar ingreso y entrar'}
              </button>
            </div>
          </form>
        ) : (
          <div className="p-6 space-y-5">
            {!isInstructorSession ? (
              <div className="rounded-lg border border-[#DCE3DE] dark:border-[#26352C] bg-[#FAFBF9] dark:bg-[#0E1712] p-5 text-center space-y-3">
                <p className="text-sm font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                  Autenticación del Instructor SENA
                </p>
                <p className="text-xs text-[#425249] dark:text-[#B9C7BF]">
                  Inicia sesión con tu cuenta Google para crear nuevas Fichas, configurar videos de
                  YouTube y consultar la bitácora privada de documentos y evaluaciones.
                </p>
                <button
                  type="button"
                  onClick={onSignInInstructor}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#00324D] hover:bg-[#00263B] rounded-lg transition-colors cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Iniciar sesión con Google</span>
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3 rounded-lg bg-[#F4F7F5] dark:bg-[#0E1712] border border-[#E2E8E4] dark:border-[#223027] px-4 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0F1A14] dark:text-[#EDF2EE] truncate">
                      {authUser ? authUser.displayName || authUser.email : 'Instructor SENA (Sesión validada)'}
                    </p>
                    <p className="text-[#54645B] dark:text-[#A6B5AC] truncate">
                      {authUser ? authUser.email : 'Modo local/servidor activo · Conecta Google para Firebase'}
                    </p>
                  </div>
                  {authUser ? (
                    <button
                      type="button"
                      onClick={onSignOutInstructor}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#4A5950] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE] cursor-pointer shrink-0"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Salir</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onSignInInstructor}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#00324D] dark:text-[#9CD4F0] hover:underline cursor-pointer shrink-0"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Conectar Google</span>
                    </button>
                  )}
                </div>

                {instructorFichas.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#2E3B33] dark:text-[#C5D1CA]">
                      Tus Fichas registradas ({instructorFichas.length})
                    </p>
                    <div className="max-h-36 overflow-y-auto divide-y divide-[#E6ECE8] dark:divide-[#223027] border border-[#DCE3DE] dark:border-[#26352C] rounded-lg">
                      {instructorFichas.map((f) => (
                        <button
                          key={f.code}
                          type="button"
                          onClick={() => {
                            onSwitchFicha(f.code, 'instructor');
                            onClose();
                          }}
                          className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs transition-colors cursor-pointer ${
                            f.code === profile.sessionCode
                              ? 'bg-[#EDF7E8] dark:bg-[#172816] text-[#1D5700] dark:text-[#98EC73]'
                              : 'hover:bg-[#F7F8F7] dark:hover:bg-[#1B2920] text-[#0F1A14] dark:text-[#EDF2EE]'
                          }`}
                        >
                          <div className="min-w-0">
                            <span className="font-mono font-semibold">Ficha {f.code}</span>
                            <span className="mx-1.5 text-[#54645B]">·</span>
                            <span className="truncate">{f.programName}</span>
                          </div>
                          <span className="text-[11px] font-medium shrink-0">
                            {f.status === 'archived' ? 'Archivada' : 'Activa'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <form
                  onSubmit={handleCreateSubmit}
                  className="space-y-3 border-t border-[#E6ECE8] dark:border-[#223027] pt-4"
                >
                  <p className="text-xs font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                    Crear o actualizar una Ficha
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="new-ficha-code"
                        className="block text-xs font-medium text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
                      >
                        Número de identificación de la Ficha *
                      </label>
                      <input
                        ref={newFichaInputRef}
                        id="new-ficha-code"
                        type="text"
                        required
                        minLength={2}
                        maxLength={32}
                        value={newCode}
                        onChange={(e) => setNewCode(e.target.value)}
                        placeholder="Ej. 2945102"
                        className="w-full px-3 py-2 text-xs font-mono border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="new-instructor"
                        className="block text-xs font-medium text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
                      >
                        Instructor
                      </label>
                      <input
                        id="new-instructor"
                        type="text"
                        required
                        value={instructorName}
                        onChange={(e) => setInstructorName(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="new-program"
                      className="block text-xs font-medium text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
                    >
                      Programa de Formación
                    </label>
                    <input
                      id="new-program"
                      type="text"
                      required
                      value={programName}
                      onChange={(e) => setProgramName(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="new-center"
                      className="block text-xs font-medium text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
                    >
                      Centro de Formación
                    </label>
                    <input
                      id="new-center"
                      type="text"
                      required
                      value={centerName}
                      onChange={(e) => setCenterName(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="new-inst-video"
                        className="block text-xs font-medium text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
                      >
                        YouTube Presentación (opcional)
                      </label>
                      <input
                        id="new-inst-video"
                        type="text"
                        value={institutionalVideoUrl}
                        onChange={(e) => setInstitutionalVideoUrl(e.target.value)}
                        placeholder="URL de YouTube"
                        className="w-full px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="new-himno-video"
                        className="block text-xs font-medium text-[#2E3B33] dark:text-[#C5D1CA] mb-1"
                      >
                        YouTube Himno SENA (opcional)
                      </label>
                      <input
                        id="new-himno-video"
                        type="text"
                        value={himnoVideoUrl}
                        onChange={(e) => setHimnoVideoUrl(e.target.value)}
                        placeholder="URL de YouTube"
                        className="w-full px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                      />
                    </div>
                  </div>

                  {errorMsg && (
                    <p
                      className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]"
                      role="alert"
                    >
                      {errorMsg}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 text-sm font-medium text-[#4A5950] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE] cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-5 py-2 text-sm font-semibold text-white bg-[#00324D] hover:bg-[#00263B] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                    >
                      {saving ? 'Guardando...' : 'Guardar y activar Ficha'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
