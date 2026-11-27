import React, { useState } from 'react';
import { ArrowRight, Compass, ShieldCheck } from 'lucide-react';
import { SenaLogo } from './SenaLogo.tsx';
import { InstitutionalVideos } from './InstitutionalVideos.tsx';
import {
  SENA_IDENTITY_PILLARS,
  SENA_SYMBOLS,
  SENA_VALUES,
  type SymbolElement,
} from '../data/senaContent.ts';
import type { AppSection } from './Header.tsx';

interface IdentityModuleProps {
  sessionCode: string;
  programName: string;
  himnoVideoUrl: string;
  institutionalVideoUrl: string;
  isOwnerInstructor: boolean;
  onSaveVideos?: (himnoUrl: string, institutionalUrl: string) => Promise<void>;
  onNavigate: (section: AppSection) => void;
  onOpenSessionModal: () => void;
}

const HERO_IMG = '/src/assets/images/hero_sena_campus_1795551748108.jpg';

export const IdentityModule: React.FC<IdentityModuleProps> = ({
  sessionCode,
  programName,
  himnoVideoUrl,
  institutionalVideoUrl,
  isOwnerInstructor,
  onSaveVideos,
  onNavigate,
  onOpenSessionModal,
}) => {
  const [activeSymbolId, setActiveSymbolId] = useState<SymbolElement['id']>('escudo');
  const [activeEscudoPart, setActiveEscudoPart] = useState<number>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const activeSymbol = SENA_SYMBOLS.find((s) => s.id === activeSymbolId) || SENA_SYMBOLS[0];

  return (
    <div className="space-y-16 pb-12">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 sm:p-8 transition-colors duration-300">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5950] dark:text-[#A6B5AC]">
                <span className="font-mono font-medium text-[#2A7D00] dark:text-[#57D121]">
                  Ficha {sessionCode}
                </span>
                <span aria-hidden="true">·</span>
                <span>{programName}</span>
              </div>
              <SenaLogo className="w-9 h-9 shrink-0" />
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-[#0F1A14] dark:text-[#EDF2EE] leading-[1.12]">
              Identidad y Reglamento del Aprendiz SENA
            </h1>

            <p className="text-base text-[#425249] dark:text-[#B9C7BF] leading-relaxed max-w-xl">
              Espacio interactivo de inducción para comprender el sentido de la Formación
              Profesional Integral, tomar decisiones frente a casos reales de convivencia y participar
              en dinámicas de sensibilización en tiempo real junto a tu instructor.
            </p>
          </div>

          <div className="pt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('reglamento')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Explorar casos del Reglamento</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('envivo')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#00324D] dark:text-[#9CD4F0] bg-[#EAF2F6] dark:bg-[#122634] hover:bg-[#DCE9F0] dark:hover:bg-[#193345] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Ir a Sensibilización en Vivo</span>
            </button>
            <button
              type="button"
              onClick={onOpenSessionModal}
              className="px-4 py-2.5 text-sm font-medium text-[#425249] dark:text-[#B9C7BF] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE] cursor-pointer whitespace-nowrap shrink-0"
            >
              Cambiar rol o ficha
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl overflow-hidden border border-[#DCE3DE] dark:border-[#26352C] bg-[#E8EEEA] dark:bg-[#131D17] min-h-[280px]">
          {!heroImgFailed ? (
            <img
              src={HERO_IMG}
              alt="Aprendices del SENA colaborando en un ambiente técnico de formación"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover lg:min-h-[360px]"
            />
          ) : (
            <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EAF2EC] to-[#DCE6DF] dark:from-[#131D17] dark:to-[#1B2920]">
              <Compass className="w-10 h-10 text-[#2A7D00] dark:text-[#57D121] mb-3" />
              <p className="text-sm font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                Formación Profesional Integral SENA
              </p>
              <p className="text-xs text-[#4A5950] dark:text-[#A6B5AC] mt-1">
                Ambientes de aprendizaje técnico, tecnológico y humano
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 4-column Institutional Proof Strip */}
      <section
        aria-label="Cifras clave de la inducción"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-5">
          <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">Fundación institucional</p>
          <p className="text-2xl font-semibold text-[#0F1A14] dark:text-[#EDF2EE] mt-1 font-mono tabular-nums">
            1957
          </p>
          <p className="text-xs text-[#425249] dark:text-[#B9C7BF] mt-1">
            Decreto 118 · Rodolfo Martínez Tono
          </p>
        </div>
        <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-5">
          <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">Modelo pedagógico FPI</p>
          <p className="text-2xl font-semibold text-[#0F1A14] dark:text-[#EDF2EE] mt-1 font-mono tabular-nums">
            3 Saberes
          </p>
          <p className="text-xs text-[#425249] dark:text-[#B9C7BF] mt-1">
            Saber, Saber Hacer y Saber Ser
          </p>
        </div>
        <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-5">
          <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">Simulador normativo</p>
          <p className="text-2xl font-semibold text-[#0F1A14] dark:text-[#EDF2EE] mt-1 font-mono tabular-nums">
            6 Casos
          </p>
          <p className="text-xs text-[#425249] dark:text-[#B9C7BF] mt-1">
            Deberes, faltas y debido proceso
          </p>
        </div>
        <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-5">
          <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">Evaluación diagnóstica</p>
          <p className="text-2xl font-semibold text-[#0F1A14] dark:text-[#EDF2EE] mt-1 font-mono tabular-nums">
            5 Ejes
          </p>
          <p className="text-xs text-[#425249] dark:text-[#B9C7BF] mt-1">
            Retroalimentación inmediata al instructor
          </p>
        </div>
      </section>

      {/* Interactive SENA Symbols Explorer */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCE3DE] dark:border-[#26352C] pb-4">
          <div>
            <p className="text-xs font-medium text-[#2A7D00] dark:text-[#57D121]">
              01. Identidad Institucional
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1A14] dark:text-[#EDF2EE] mt-1">
              Anatomía de los Símbolos SENA
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Símbolos del SENA"
            className="inline-flex items-center gap-1 p-1 bg-[#EEF2EF] dark:bg-[#131D17] border border-transparent dark:border-[#26352C] rounded-lg self-start sm:self-auto"
          >
            {SENA_SYMBOLS.map((sym) => {
              const selected = sym.id === activeSymbolId;
              return (
                <button
                  key={sym.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveSymbolId(sym.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-white dark:bg-[#1E2D24] text-[#0F1A14] dark:text-[#EDF2EE] shadow-sm'
                      : 'text-[#4A5950] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE]'
                  }`}
                >
                  {sym.id === 'escudo'
                    ? 'Escudo'
                    : sym.id === 'bandera'
                    ? 'Bandera'
                    : 'Logosímbolo'}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Interactive Visual Stage */}
          <div className="lg:col-span-5 bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 space-y-5">
            {activeSymbolId === 'escudo' && (
              <div className="space-y-4">
                <div className="aspect-[4/3] rounded-lg bg-[#F4F7F5] dark:bg-[#0E1712] border border-[#E2E8E4] dark:border-[#223027] flex items-center justify-center p-6">
                  <img
                    src="https://www.sena.edu.co/assets/escudo-CKAC4aSg.png"
                    alt="Escudo oficial del SENA"
                    referrerPolicy="no-referrer"
                    className="w-full h-full max-h-[220px] object-contain"
                  />
                </div>
                <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">
                  Escudo oficial del SENA. Haz clic en cada elemento a la derecha para consultar su
                  significado productivo.
                </p>
              </div>
            )}

            {activeSymbolId === 'logosimbolo' && (
              <div className="space-y-4">
                <div className="aspect-[4/3] rounded-lg bg-[#F4F7F5] dark:bg-[#0E1712] border border-[#E2E8E4] dark:border-[#223027] flex flex-col items-center justify-center p-6">
                  <SenaLogo
                    className="w-44 h-44"
                    title="Logosímbolo oficial del SENA"
                  />
                </div>
                <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">
                  Logosímbolo oficial del SENA: el ser humano en el centro trazando su propio
                  camino hacia el horizonte.
                </p>
              </div>
            )}

            {activeSymbolId === 'bandera' && (
              <div className="space-y-4">
                <div className="aspect-[4/3] rounded-lg bg-[#EEF2EF] dark:bg-[#0E1712] border border-[#E2E8E4] dark:border-[#223027] flex items-center justify-center p-6">
                  <div className="w-full max-w-[260px] aspect-[3/2] bg-white rounded-md border border-[#DCE3DE] shadow-sm flex items-center justify-center p-4">
                    <SenaLogo
                      className="w-20 h-20"
                      title="Bandera blanca institucional con el emblema del SENA"
                    />
                  </div>
                </div>
                <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">
                  El fondo blanco representa la paz, la serenidad y la transparencia del servicio
                  público formativo.
                </p>
              </div>
            )}
          </div>

          {/* Right Explanation Column */}
          <div className="lg:col-span-7 bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <p className="text-xs font-medium text-[#54645B] dark:text-[#A6B5AC]">
                {activeSymbol.subtitle}
              </p>
              <h3 className="text-2xl font-bold text-[#0F1A14] dark:text-[#EDF2EE] mt-1">
                {activeSymbol.title}
              </h3>
              <p className="text-sm text-[#425249] dark:text-[#B9C7BF] leading-relaxed mt-2">
                {activeSymbol.summary}
              </p>
            </div>

            <div className="divide-y divide-[#E6ECE8] dark:divide-[#223027] border-t border-[#E6ECE8] dark:border-[#223027]">
              {activeSymbol.parts.map((part, idx) => {
                const highlighted = activeSymbolId === 'escudo' && activeEscudoPart === idx;
                return (
                  <div
                    key={part.name}
                    onClick={() => activeSymbolId === 'escudo' && setActiveEscudoPart(idx)}
                    className={`py-4 transition-colors ${
                      activeSymbolId === 'escudo' ? 'cursor-pointer' : ''
                    } ${
                      highlighted ? 'bg-[#F3F9F0] dark:bg-[#172816] -mx-3 px-3 rounded-lg' : ''
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                      {part.name}
                    </p>
                    <p className="text-sm text-[#425249] dark:text-[#B9C7BF] mt-1 leading-relaxed">
                      {part.meaning}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Mission, Vision, FPI Pillars */}
      <section className="space-y-6">
        <div>
          <p className="text-xs font-medium text-[#2A7D00] dark:text-[#57D121]">
            02. Horizonte Institucional
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1A14] dark:text-[#EDF2EE] mt-1">
            Misión, Visión y Formación Profesional Integral
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SENA_IDENTITY_PILLARS.map((pillar, index) => (
            <article
              key={pillar.id}
              className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 space-y-2"
            >
              <div className="flex items-center gap-2 text-xs text-[#54645B] dark:text-[#A6B5AC]">
                <span className="font-mono font-semibold text-[#2A7D00] dark:text-[#57D121]">
                  0{index + 1}
                </span>
                <span aria-hidden="true">·</span>
                <span>{pillar.tagline}</span>
              </div>
              <h3 className="text-xl font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                {pillar.title}
              </h3>
              <p className="text-sm text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
                {pillar.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Ethical Values Matrix */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#2A7D00] dark:text-[#57D121]">
              03. Código de Integridad
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1A14] dark:text-[#EDF2EE] mt-1">
              Valores SENA en la práctica diaria del aprendiz
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('evaluacion')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#2A7D00] dark:text-[#57D121] hover:text-[#1D5700] dark:hover:text-[#7CE64F] cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Comprobar conocimientos en la evaluación</span>
          </button>
        </div>

        <div className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl divide-y divide-[#E6ECE8] dark:divide-[#223027]">
          {SENA_VALUES.map((val) => (
            <div
              key={val.name}
              className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start"
            >
              <div className="md:col-span-3">
                <h3 className="text-base font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                  {val.name}
                </h3>
              </div>
              <div className="md:col-span-4">
                <p className="text-sm text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
                  {val.meaning}
                </p>
              </div>
              <div className="md:col-span-5">
                <p className="text-xs text-[#54645B] dark:text-[#A6B5AC] font-medium">
                  Aplicación en ambiente:
                </p>
                <p className="text-sm text-[#1E2923] dark:text-[#D9E3DD] mt-0.5 leading-relaxed">
                  {val.practiceExample}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <InstitutionalVideos
        himnoVideoUrl={himnoVideoUrl}
        institutionalVideoUrl={institutionalVideoUrl}
        isOwnerInstructor={isOwnerInstructor}
        onSaveVideos={onSaveVideos}
      />
    </div>
  );
};
