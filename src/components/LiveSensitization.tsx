import React, { useState } from 'react';
import { Check, Copy, Eye, EyeOff, RotateCcw, Send, Radio } from 'lucide-react';
import { LIVE_DILEMMAS } from '../data/senaContent.ts';
import type { ConnectionState, UserProfile } from '../hooks/useFirestoreFicha.ts';
import type { FichaRecord, LiveReflection, LiveVoteRecord } from '../types/session.ts';

interface LiveSensitizationProps {
  ficha: FichaRecord | null;
  fichaStatus: ConnectionState;
  profile: UserProfile;
  isOwnerInstructor: boolean;
  votes: LiveVoteRecord[];
  reflections: LiveReflection[];
  onOpenSessionModal: () => void;
  onCastVote: (dilemmaId: string, optionIndex: number) => Promise<void>;
  onSubmitReflection: (axis: string, text: string) => Promise<void>;
  onSetDilemma: (dilemmaId: string) => Promise<void>;
  onRevealCriterion: (revealed: boolean) => Promise<void>;
  onResetDilemma: (dilemmaId: string) => Promise<void>;
  onSetPulse: (prompt: string) => Promise<void>;
}

const COMMITMENT_AXES = [
  'Convivencia y Respeto',
  'Honestidad Académica',
  'Cuidado de Ambientes',
  'Puntualidad y Compromiso',
  'Orgullo e Identidad SENA',
];

export const LiveSensitization: React.FC<LiveSensitizationProps> = ({
  ficha,
  fichaStatus,
  profile,
  isOwnerInstructor,
  votes,
  reflections,
  onOpenSessionModal,
  onCastVote,
  onSubmitReflection,
  onSetDilemma,
  onRevealCriterion,
  onResetDilemma,
  onSetPulse,
}) => {
  const [reflectionText, setReflectionText] = useState('');
  const [reflectionAxis, setReflectionAxis] = useState(COMMITMENT_AXES[0]);
  const [customPulsePrompt, setCustomPulsePrompt] = useState(
    ficha?.pulsePrompt ||
      '¿Cuál es tu compromiso principal como aprendiz SENA al iniciar esta formación?'
  );
  const [copiedLink, setCopiedLink] = useState(false);

  if (fichaStatus === 'not_found' || !ficha) {
    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-8 text-center space-y-4 my-8">
        <Radio className="w-8 h-8 text-[#2A7D00] dark:text-[#57D121] mx-auto" />
        <h1 className="text-xl font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
          {fichaStatus === 'connecting'
            ? `Conectando con la Ficha ${profile.sessionCode}...`
            : `La Ficha ${profile.sessionCode} aún no existe en la nube`}
        </h1>
        <p className="text-sm text-[#425249] dark:text-[#B9C7BF]">
          Si eres el instructor, inicia sesión con Google y crea la Ficha. Si eres aprendiz, verifica
          el código con tu instructor.
        </p>
        <button
          type="button"
          onClick={onOpenSessionModal}
          className="px-5 py-2.5 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] rounded-lg transition-colors cursor-pointer"
        >
          Configurar o ingresar a una Ficha
        </button>
      </div>
    );
  }

  const activeDilemma =
    LIVE_DILEMMAS.find((d) => d.id === ficha.activeDilemmaId) || LIVE_DILEMMAS[0];

  const dilemmaVotes = votes.filter((v) => v.dilemmaId === activeDilemma.id);
  const totalVotes = dilemmaVotes.length;
  const myVote = dilemmaVotes.find((v) => v.participantId === profile.participantId);

  const optionCounts = activeDilemma.options.map((_, idx) =>
    dilemmaVotes.filter((v) => v.optionIndex === idx).length
  );

  const showResults = isOwnerInstructor || Boolean(myVote) || ficha.criterionRevealed;

  const handleCopyInviteLink = () => {
    const url = `${window.location.origin}?ficha=${encodeURIComponent(ficha.code)}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const handleReflectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reflectionText.trim().length < 2) return;
    await onSubmitReflection(reflectionAxis, reflectionText.trim());
    setReflectionText('');
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header & Live Connection State */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#DCE3DE] dark:border-[#26352C] pb-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#54645B] dark:text-[#A6B5AC]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#2A7D00] dark:text-[#57D121]">
              <Radio className="w-3.5 h-3.5" />
              <span>Conectado en la nube · Ficha {ficha.code}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>{ficha.programName}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
            Sensibilización en Tiempo Real
          </h1>
          <p className="text-sm text-[#425249] dark:text-[#B9C7BF] max-w-2xl">
            Dinámica sincrónica entre instructor y aprendices para analizar dilemas éticos y
            normativos del Reglamento del Aprendiz en vivo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCopyInviteLink}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#00324D] dark:text-[#9CD4F0] bg-[#EAF2F6] dark:bg-[#122634] hover:bg-[#DCE9F0] dark:hover:bg-[#193345] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Enlace copiado' : 'Copiar enlace para aprendices'}</span>
          </button>
        </div>
      </div>

      {/* Instructor Live Control Bar */}
      {isOwnerInstructor && (
        <section
          aria-label="Controles de conducción en vivo"
          className="bg-[#EEF2EF] dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                Conducción en vivo del Instructor
              </h2>
              <p className="text-xs text-[#4A5950] dark:text-[#A6B5AC]">
                El escenario que selecciones aquí se actualiza al instante en la pantalla de todos
                los aprendices conectados.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void onRevealCriterion(!ficha.criterionRevealed)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  ficha.criterionRevealed
                    ? 'bg-[#00324D] text-white'
                    : 'bg-[#2A7D00] text-white hover:bg-[#236900]'
                }`}
              >
                {ficha.criterionRevealed ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Ocultar criterio SENA</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Revelar criterio SENA a la ficha</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => void onResetDilemma(activeDilemma.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#2E3B33] dark:text-[#D5E0D9] bg-white dark:bg-[#1B2920] border border-[#DCE3DE] dark:border-[#2C3D32] hover:bg-[#F7F8F7] dark:hover:bg-[#233429] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reiniciar votación</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {LIVE_DILEMMAS.map((dilemma, i) => {
              const active = dilemma.id === activeDilemma.id;
              return (
                <button
                  key={dilemma.id}
                  type="button"
                  onClick={() => void onSetDilemma(dilemma.id)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white dark:bg-[#1A2919] border-[#2A7D00] dark:border-[#57D121] text-[#1D5700] dark:text-[#98EC73] font-semibold'
                      : 'bg-white/60 dark:bg-[#0E1712] border-[#DCE3DE] dark:border-[#26352C] text-[#4A5950] dark:text-[#A6B5AC] hover:bg-white dark:hover:bg-[#19261E]'
                  }`}
                >
                  0{i + 1}. {dilemma.axis}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Live Stage: Active Dilemma + Real-time Wall */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Live Dilemma Voting & Institutional Reveal */}
        <div className="lg:col-span-7 bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#54645B] dark:text-[#A6B5AC]">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#2A7D00] dark:text-[#57D121]">
                {activeDilemma.axis}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeDilemma.articleRef}</span>
            </div>
            <span className="font-mono tabular-nums font-medium text-[#0F1A14] dark:text-[#EDF2EE]">
              {totalVotes} {totalVotes === 1 ? 'voto registrado' : 'votos registrados'}
            </span>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
              {activeDilemma.title}
            </h2>
            <p className="text-sm sm:text-base text-[#34423A] dark:text-[#D1DDD6] leading-relaxed bg-[#F4F7F5] dark:bg-[#0E1712] border border-[#E2E8E4] dark:border-[#223027] rounded-lg p-4">
              {activeDilemma.context}
            </p>
            <p className="text-sm font-semibold text-[#0F1A14] dark:text-[#EDF2EE] pt-1">
              {activeDilemma.question}
            </p>
          </div>

          <div className="space-y-3">
            {activeDilemma.options.map((optText, idx) => {
              const count = optionCounts[idx] || 0;
              const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
              const isMyChoice = myVote?.optionIndex === idx;
              const isRecommended = idx === activeDilemma.recommendedIndex;
              const revealed = ficha.criterionRevealed;

              return (
                <button
                  key={optText}
                  type="button"
                  onClick={() => void onCastVote(activeDilemma.id, idx)}
                  className={`w-full text-left rounded-lg border p-4 transition-colors cursor-pointer relative overflow-hidden ${
                    revealed && isRecommended
                      ? 'border-[#2A7D00] dark:border-[#57D121] bg-[#F3F9F0] dark:bg-[#172C14]'
                      : isMyChoice
                      ? 'border-[#00324D] dark:border-[#5BA8D6] bg-[#F2F7FA] dark:bg-[#122634]'
                      : 'border-[#DCE3DE] dark:border-[#26352C] bg-white dark:bg-[#16221B] hover:bg-[#F7F9F7] dark:hover:bg-[#1C2B22]'
                  }`}
                >
                  {showResults && (
                    <div
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                        revealed && isRecommended
                          ? 'bg-[#2A7D00]/12 dark:bg-[#57D121]/18'
                          : 'bg-[#00324D]/8 dark:bg-[#5BA8D6]/14'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  )}
                  <div className="relative flex items-start justify-between gap-4">
                    <span className="text-sm text-[#0F1A14] dark:text-[#EDF2EE] leading-relaxed">
                      {optText}
                      {isMyChoice && (
                        <span className="ml-2 text-xs font-semibold text-[#00324D] dark:text-[#8CD0F2]">
                          (Tu respuesta)
                        </span>
                      )}
                      {revealed && isRecommended && (
                        <span className="ml-2 text-xs font-semibold text-[#2A7D00] dark:text-[#7FE554]">
                          (Criterio SENA)
                        </span>
                      )}
                    </span>
                    {showResults && (
                      <span className="text-xs font-mono tabular-nums font-semibold text-[#2E3B33] dark:text-[#D5E0D9] shrink-0">
                        {pct}% ({count})
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {!myVote && !isOwnerInstructor && (
            <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">
              Selecciona una opción para enviar tu postura en tiempo real y ver cómo opina el
              grupo.
            </p>
          )}

          {ficha.criterionRevealed ? (
            <div className="rounded-lg border border-[#B7DFAA] dark:border-[#2D5E29] bg-[#F3F9F0] dark:bg-[#142613] p-5 space-y-2.5">
              <p className="text-xs font-semibold text-[#1D5700] dark:text-[#98EC73]">
                Criterio Institucional y Análisis Normativo
              </p>
              <p className="text-sm text-[#1E2923] dark:text-[#D9E5DD] leading-relaxed">
                {activeDilemma.institutionalCriterion}
              </p>
              <p className="text-xs text-[#3D4E44] dark:text-[#B9C7BF] pt-1 border-t border-[#D3EACA] dark:border-[#244721]">
                <strong className="font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                  Diálogo en sala:{' '}
                </strong>
                {activeDilemma.debatePrompt}
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-[#CBD4CE] dark:border-[#2E4035] bg-[#FAFBF9] dark:bg-[#0E1712] p-4 text-xs text-[#54645B] dark:text-[#A6B5AC]">
              {isOwnerInstructor
                ? 'Cuando finalice la votación del grupo, haz clic en «Revelar criterio SENA a la ficha» para proyectar el análisis normativo y la pregunta de debate.'
                : 'Esperando a que el instructor revele el criterio normativo y abra el debate grupal.'}
            </div>
          )}
        </div>

        {/* Right: Live Reflection & Commitment Wall */}
        <div className="lg:col-span-5 bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 space-y-5">
          <div>
            <p className="text-xs font-medium text-[#2A7D00] dark:text-[#57D121]">
              Muro en Tiempo Real
            </p>
            <h2 className="text-lg font-bold text-[#0F1A14] dark:text-[#EDF2EE] mt-0.5">
              Compromisos y Reflexión de la Ficha
            </h2>
            <p className="text-sm text-[#425249] dark:text-[#B9C7BF] mt-1">{ficha.pulsePrompt}</p>
          </div>

          {isOwnerInstructor && (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={customPulsePrompt}
                onChange={(e) => setCustomPulsePrompt(e.target.value)}
                aria-label="Pregunta disparadora para el muro de sensibilización"
                className="flex-1 px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-[#F7F8F7] dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
              />
              <button
                type="button"
                onClick={() => void onSetPulse(customPulsePrompt)}
                className="px-3 py-2 text-xs font-semibold text-white bg-[#00324D] hover:bg-[#00263B] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Actualizar pregunta
              </button>
            </div>
          )}

          <form
            onSubmit={handleReflectionSubmit}
            className="space-y-3 border-t border-[#E6ECE8] dark:border-[#223027] pt-4"
          >
            <div>
              <label
                htmlFor="reflection-axis"
                className="block text-xs font-medium text-[#54645B] dark:text-[#A6B5AC] mb-1"
              >
                Eje de compromiso
              </label>
              <select
                id="reflection-axis"
                value={reflectionAxis}
                onChange={(e) => setReflectionAxis(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
              >
                {COMMITMENT_AXES.map((ax) => (
                  <option key={ax} value={ax}>
                    {ax}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
                maxLength={220}
                placeholder="Escribe tu reflexión o compromiso en una frase..."
                className="flex-1 px-3 py-2 text-sm border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-white dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE] placeholder:text-[#738279]"
              />
              <button
                type="submit"
                disabled={reflectionText.trim().length < 2}
                aria-label="Enviar compromiso al muro"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] disabled:opacity-50 rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Enviar</span>
              </button>
            </div>
          </form>

          {/* Live Reflections Feed */}
          <div className="divide-y divide-[#E6ECE8] dark:divide-[#223027] border-t border-[#E6ECE8] dark:border-[#223027] max-h-[380px] overflow-y-auto">
            {reflections.length === 0 ? (
              <div className="py-8 text-center space-y-1">
                <p className="text-sm font-medium text-[#2E3B33] dark:text-[#D5E0D9]">
                  Aún no hay compromisos publicados en esta ficha
                </p>
                <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">
                  Los aportes de cada aprendiz aparecerán aquí instantáneamente para conversar en
                  sala.
                </p>
              </div>
            ) : (
              reflections.map((ref) => (
                <div key={ref.id} className="py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#54645B] dark:text-[#A6B5AC]">
                    <span className="font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                      {ref.displayName}
                    </span>
                    <span>{ref.axis}</span>
                  </div>
                  <p className="text-sm text-[#2E3B33] dark:text-[#D5E0D9] leading-relaxed">
                    {ref.text}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
