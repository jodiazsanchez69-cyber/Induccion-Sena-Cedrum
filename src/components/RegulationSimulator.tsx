import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ArrowRight,
  BookOpen,
  Users,
  AlertCircle,
  Compass,
  Target,
} from 'lucide-react';
import {
  REGULATION_CHAPTERS,
  SIMULATOR_CASES,
  type RegulationChapterId,
} from '../data/senaContent.ts';

interface RegulationSimulatorProps {
  completedIds: string[];
  onCompleteCase: (caseId: string) => void;
  onGoToLive: () => void;
}

const SAFETY_IMG = '/src/assets/images/workshop_safety_scene_1795551748795.jpg';

export const RegulationSimulator: React.FC<RegulationSimulatorProps> = ({
  completedIds,
  onCompleteCase,
  onGoToLive,
}) => {
  const [activeChapterFilter, setActiveChapterFilter] = useState<'all' | RegulationChapterId>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
  const [safetyImgFailed, setSafetyImgFailed] = useState(false);

  const currentCase = SIMULATOR_CASES[activeIndex] || SIMULATOR_CASES[0];
  const currentChapter =
    REGULATION_CHAPTERS.find((ch) => ch.id === currentCase.chapterId) || REGULATION_CHAPTERS[0];

  const visibleCases = useMemo(() => {
    return SIMULATOR_CASES.map((item, globalIndex) => ({ item, globalIndex })).filter(
      ({ item }) => activeChapterFilter === 'all' || item.chapterId === activeChapterFilter
    );
  }, [activeChapterFilter]);

  const selectedOption =
    selectedOptionIdx !== null ? currentCase.options[selectedOptionIdx] : null;

  const handleSelectOption = (idx: number) => {
    setSelectedOptionIdx(idx);
    if (currentCase.options[idx]?.isCorrect) {
      onCompleteCase(currentCase.id);
    }
  };

  const handleSelectCase = (globalIdx: number) => {
    setActiveIndex(globalIdx);
    setSelectedOptionIdx(null);
  };

  const handleSelectChapter = (chapterId: 'all' | RegulationChapterId) => {
    setActiveChapterFilter(chapterId);
    if (chapterId !== 'all' && currentCase.chapterId !== chapterId) {
      const firstInChapter = SIMULATOR_CASES.findIndex((c) => c.chapterId === chapterId);
      if (firstInChapter >= 0) {
        setActiveIndex(firstInChapter);
        setSelectedOptionIdx(null);
      }
    }
  };

  const handleNextCase = () => {
    if (visibleCases.length === 0) return;
    const posInVisible = visibleCases.findIndex((v) => v.globalIndex === activeIndex);
    const nextVisible =
      posInVisible >= 0
        ? visibleCases[(posInVisible + 1) % visibleCases.length]
        : visibleCases[0];
    handleSelectCase(nextVisible.globalIndex);
  };

  const masteredCount = completedIds.filter((id) =>
    SIMULATOR_CASES.some((c) => c.id === id)
  ).length;
  const masteryPct = Math.round((masteredCount / SIMULATOR_CASES.length) * 100);

  return (
    <div className="space-y-8 pb-12">
      {/* Header summary */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DCE3DE] dark:border-[#26352C] pb-5">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#2A7D00] dark:text-[#57D121]">
            Simulador de Decisiones · Acuerdo 009 de 2024
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
            Casos prácticos del Reglamento del Aprendiz SENA
          </h1>
          <p className="text-sm text-[#425249] dark:text-[#B9C7BF] max-w-2xl">
            Recorre los 5 capítulos (Artículos 1 al 53) a través de escenarios reales de formación,
            evalúa tus decisiones y consulta el fundamento reglamentario paso a paso.
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0">
          <div>
            <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">Casos apropiados</p>
            <p className="text-xl font-semibold text-[#0F1A14] dark:text-[#EDF2EE] font-mono tabular-nums">
              {masteredCount}/{SIMULATOR_CASES.length}{' '}
              <span className="text-sm font-normal text-[#54645B] dark:text-[#A6B5AC]">
                ({masteryPct}%)
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToLive}
            className="px-4 py-2 text-xs font-semibold text-[#00324D] dark:text-[#9CD4F0] bg-[#EAF2F6] dark:bg-[#122634] hover:bg-[#DCE9F0] dark:hover:bg-[#193345] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Debatir en Vivo
          </button>
        </div>
      </div>

      {/* Chapter Filter & Objective Banner */}
      <div className="space-y-4">
        <div
          role="tablist"
          aria-label="Capítulos del Reglamento del Aprendiz"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeChapterFilter === 'all'}
            onClick={() => handleSelectChapter('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
              activeChapterFilter === 'all'
                ? 'bg-[#2A7D00] text-white border-[#2A7D00]'
                : 'bg-white dark:bg-[#131D17] text-[#34423A] dark:text-[#D1DDD6] border-[#DCE3DE] dark:border-[#26352C] hover:bg-[#F4F7F5] dark:hover:bg-[#1A261F]'
            }`}
          >
            Todos ({SIMULATOR_CASES.length})
          </button>
          {REGULATION_CHAPTERS.map((chapter) => {
            const count = SIMULATOR_CASES.filter((c) => c.chapterId === chapter.id).length;
            const isSelected = activeChapterFilter === chapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectChapter(chapter.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#2A7D00] text-white border-[#2A7D00]'
                    : 'bg-white dark:bg-[#131D17] text-[#34423A] dark:text-[#D1DDD6] border-[#DCE3DE] dark:border-[#26352C] hover:bg-[#F4F7F5] dark:hover:bg-[#1A261F]'
                }`}
              >
                {chapter.shortLabel} ({count})
              </button>
            );
          })}
        </div>

        {/* Active Module Objective & Related Articles */}
        <div className="bg-[#F4F7F5] dark:bg-[#111B15] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-5 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2A7D00] dark:text-[#57D121]">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>{currentChapter.title}</span>
            </div>
            <p className="text-xs text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
              {currentChapter.articles}
            </p>
          </div>
          <div className="md:col-span-7 md:border-l md:border-[#DCE3DE] dark:md:border-[#26352C] md:pl-4 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00324D] dark:text-[#9CD4F0]">
              <Target className="w-3.5 h-3.5 shrink-0" />
              <span>Objetivo del módulo</span>
            </div>
            <p className="text-xs sm:text-sm text-[#1E2923] dark:text-[#E2EBE5] leading-relaxed">
              {currentChapter.objective}
            </p>
          </div>
        </div>
      </div>

      {/* Two-Zone Educational Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left/Main Interactive Stage (11-Step Sequence) */}
        <div className="lg:col-span-8 bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#54645B] dark:text-[#A6B5AC]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-semibold text-[#2A7D00] dark:text-[#57D121] tabular-nums">
                Caso {String(activeIndex + 1).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#1E2923] dark:text-[#EDF2EE]">
                {currentCase.topic}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentChapter.shortLabel}</span>
            </div>
            {completedIds.includes(currentCase.id) && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2A7D00] dark:text-[#57D121]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Apropiado</span>
              </span>
            )}
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
            {currentCase.title}
          </h2>

          {/* Step 1: Contexto del caso */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#54645B] dark:text-[#A6B5AC]">
              1. Contexto del caso
            </p>
            <p className="text-sm sm:text-base text-[#34423A] dark:text-[#D1DDD6] leading-relaxed bg-[#F4F7F5] dark:bg-[#0E1712] border border-[#E2E8E4] dark:border-[#223027] rounded-lg p-4">
              {currentCase.context}
            </p>
          </div>

          {/* Step 2 & Step 3: Personajes involucrados + Descripción del problema */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg border border-[#E2E8E4] dark:border-[#223027] bg-[#FAFBF9] dark:bg-[#101914] p-4 space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00324D] dark:text-[#9CD4F0]">
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span>2. Personajes involucrados</span>
              </div>
              <ul className="space-y-1 text-xs sm:text-sm text-[#34423A] dark:text-[#D1DDD6] list-disc list-inside">
                {currentCase.characters.map((person) => (
                  <li key={person}>{person}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-[#E2E8E4] dark:border-[#223027] bg-[#FAFBF9] dark:bg-[#101914] p-4 space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#92400E] dark:text-[#FBBF24]">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>3. Descripción del problema</span>
              </div>
              <p className="text-xs sm:text-sm text-[#34423A] dark:text-[#D1DDD6] leading-relaxed">
                {currentCase.problem}
              </p>
            </div>
          </div>

          {currentCase.id === 'cap3-uso-recursos' && !safetyImgFailed && (
            <div className="rounded-lg overflow-hidden border border-[#E2E8E4] dark:border-[#26352C] max-h-56">
              <img
                src={SAFETY_IMG}
                alt="Ambiente técnico de taller SENA con herramientas y equipos institucionales"
                referrerPolicy="no-referrer"
                onError={() => setSafetyImgFailed(true)}
                className="w-full h-56 object-cover"
              />
            </div>
          )}

          {/* Step 4, 5 & 6: Pregunta de decisión y selección de opciones */}
          <div className="space-y-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#54645B] dark:text-[#A6B5AC]">
                4. Pregunta de decisión
              </p>
              <p className="text-sm sm:text-base font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                {currentCase.question}
              </p>
            </div>

            <div className="space-y-2.5">
              {currentCase.options.map((opt, idx) => {
                const isSelected = selectedOptionIdx === idx;
                let stateClass =
                  'border-[#DCE3DE] dark:border-[#26352C] bg-white dark:bg-[#16221B] hover:bg-[#F7F9F7] dark:hover:bg-[#1C2B22] text-[#1E2923] dark:text-[#E2EBE5]';
                if (isSelected) {
                  stateClass = opt.isCorrect
                    ? 'border-[#2A7D00] dark:border-[#57D121] bg-[#EDF7E8] dark:bg-[#172D14] text-[#0F1A14] dark:text-[#EDF2EE]'
                    : 'border-[#B91C1C] dark:border-[#F87171] bg-[#FEF2F2] dark:bg-[#2C1414] text-[#0F1A14] dark:text-[#EDF2EE]';
                }

                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer flex items-start gap-3 ${stateClass}`}
                  >
                    <span className="text-sm leading-relaxed">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Steps 7, 8, 9, 10 & 11: Immediate Feedback, Explanation, Article, Recommendation & Next */}
          {selectedOption && (
            <div
              className={`rounded-lg border p-5 space-y-4 ${
                selectedOption.isCorrect
                  ? 'bg-[#F3F9F0] dark:bg-[#142613] border-[#B7DFAA] dark:border-[#2D5E29]'
                  : 'bg-[#FEF7F2] dark:bg-[#291B10] border-[#F4C7A6] dark:border-[#7C441D]'
              }`}
            >
              {/* Step 7: Retroalimentación inmediata */}
              <div className="flex items-center gap-2">
                {selectedOption.isCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#2A7D00] dark:text-[#57D121] shrink-0" />
                    <span className="text-sm font-semibold text-[#1D5700] dark:text-[#98EC73]">
                      Decisión acorde al Reglamento del Aprendiz (Acuerdo 009 de 2024)
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0" />
                    <span className="text-sm font-semibold text-[#92400E] dark:text-[#FDE68A]">
                      Opción inadecuada o riesgosa · Revisa el análisis normativo
                    </span>
                  </>
                )}
              </div>

              {/* Step 8: Explicación de por qué es adecuada o inadecuada */}
              <div className="space-y-2 text-sm text-[#243129] dark:text-[#D5E0D9] leading-relaxed">
                <p>
                  <strong className="font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                    Análisis normativo:{' '}
                  </strong>
                  {selectedOption.normativeImpact}
                </p>
                <p>
                  <strong className="font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                    Sentido formativo:{' '}
                  </strong>
                  {selectedOption.pedagogicalReflection}
                </p>
              </div>

              {/* Step 9 & Step 10: Artículo relacionado + Recomendación de actuación */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-lg bg-white/80 dark:bg-[#0F1712]/80 border border-[#DCE3DE] dark:border-[#26352C] p-3.5 space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00324D] dark:text-[#9CD4F0]">
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>Artículo relacionado</span>
                  </div>
                  <p className="text-xs text-[#243129] dark:text-[#D5E0D9] leading-relaxed">
                    {currentCase.articleRef}
                  </p>
                </div>

                <div className="rounded-lg bg-white/80 dark:bg-[#0F1712]/80 border border-[#DCE3DE] dark:border-[#26352C] p-3.5 space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2A7D00] dark:text-[#57D121]">
                    <Compass className="w-3.5 h-3.5 shrink-0" />
                    <span>Recomendación de actuación</span>
                  </div>
                  <p className="text-xs text-[#243129] dark:text-[#D5E0D9] leading-relaxed">
                    {currentCase.actionRecommendation}
                  </p>
                </div>
              </div>

              {/* Step 11: Continuar al siguiente caso */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-black/10 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setSelectedOptionIdx(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A5950] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Intentar otra opción</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextCase}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] rounded-lg transition-colors cursor-pointer"
                >
                  <span>Continuar al siguiente caso</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Case Navigator */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-5 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
              Ruta de Casos por Capítulo
            </h3>
            <p className="text-xs text-[#54645B] dark:text-[#A6B5AC] mt-0.5">
              Completa los {SIMULATOR_CASES.length} escenarios para registrar tu avance ante el
              instructor.
            </p>
          </div>

          <div className="divide-y divide-[#E6ECE8] dark:divide-[#223027] border-t border-[#E6ECE8] dark:border-[#223027]">
            {visibleCases.map(({ item, globalIndex }) => {
              const isCurrent = globalIndex === activeIndex;
              const isDone = completedIds.includes(item.id);
              const chapterShort =
                REGULATION_CHAPTERS.find((c) => c.id === item.chapterId)?.shortLabel || '';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectCase(globalIndex)}
                  className={`w-full text-left py-3 px-2 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                    isCurrent
                      ? 'bg-[#F3F9F0] dark:bg-[#172816] rounded-lg px-3 my-1'
                      : 'hover:bg-[#F7F8F7] dark:hover:bg-[#1A261F]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#54645B] dark:text-[#A6B5AC] font-mono tabular-nums">
                      {String(globalIndex + 1).padStart(2, '0')} · {chapterShort}
                    </p>
                    <p
                      className={`text-sm font-medium mt-0.5 ${
                        isCurrent
                          ? 'text-[#1D5700] dark:text-[#98EC73]'
                          : 'text-[#0F1A14] dark:text-[#EDF2EE]'
                      }`}
                    >
                      {item.title}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium shrink-0 mt-1 ${
                      isDone
                        ? 'text-[#2A7D00] dark:text-[#57D121]'
                        : 'text-[#738279] dark:text-[#84968B]'
                    }`}
                  >
                    {isDone ? 'Completado' : 'Pendiente'}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
