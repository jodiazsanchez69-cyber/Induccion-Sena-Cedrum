import React, { useEffect, useState } from 'react';
import { ExternalLink, Film, Music, Save } from 'lucide-react';
import {
  DEFAULT_HIMNO_SHORT_URL,
  DEFAULT_HIMNO_VIDEO_URL,
  DEFAULT_INSTITUTIONAL_SHORT_URL,
  DEFAULT_INSTITUTIONAL_VIDEO_URL,
  parseYouTubeUrl,
} from '../utils/youtube.ts';

interface InstitutionalVideosProps {
  himnoVideoUrl: string;
  institutionalVideoUrl: string;
  isOwnerInstructor: boolean;
  onSaveVideos?: (himnoUrl: string, institutionalUrl: string) => Promise<void>;
}

const HIMNO_STANZAS = [
  {
    label: 'Coro',
    lines:
      'Estudiantes del SENA adelante / por Colombia luchad con amor / con el ánimo noble y radiante / transformémosla en mundo mejor.',
  },
  {
    label: 'Estrofa I · Patria y Virtud',
    lines:
      'De la patria el futuro destino / en las manos del joven está / el trabajo es seguro camino / que el progreso a Colombia dará.',
  },
  {
    label: 'Estrofa II · Ciencia y Técnica',
    lines:
      'En la forja del SENA se forman / hombres libres que anhelan triunfar / con la ciencia y la técnica unidas / nuevos rumbos de paz trazarán.',
  },
  {
    label: 'Estrofa III · Dignidad Humana',
    lines:
      'Hoy la patria nos grita sentida / ¡estudiantes del SENA triunfad! / solo así lograréis en la vida / más justicia, mayor libertad.',
  },
];

const INSTITUTIONAL_CHAPTERS = [
  {
    title: '01. Origen Tripartito (1957)',
    detail: 'Creado mediante Decreto 118 bajo la visión de Rodolfo Martínez Tono para unir Estado, trabajadores y empresarios.',
  },
  {
    title: '02. Formación Profesional Integral',
    detail: 'Articula conocimientos tecnológicos (Saber), práctica en ambientes reales (Saber Hacer) y ética ciudadana (Saber Ser).',
  },
  {
    title: '03. Cobertura y Gratuidad',
    detail: 'Programas técnicos, tecnológicos y complementarios gratuitos en centros de formación urbanos y rurales de Colombia.',
  },
  {
    title: '04. Empleo y Emprendimiento',
    detail: 'Conexión directa con el sector productivo mediante contrato de aprendizaje, Agencia Pública de Empleo y Fondo Emprender.',
  },
];

export const InstitutionalVideos: React.FC<InstitutionalVideosProps> = ({
  himnoVideoUrl,
  institutionalVideoUrl,
  isOwnerInstructor,
  onSaveVideos,
}) => {
  const [activeVideo, setActiveVideo] = useState<'institucional' | 'himno'>('institucional');
  const resolvedInstitutionalUrl = institutionalVideoUrl.trim() || DEFAULT_INSTITUTIONAL_VIDEO_URL;
  const resolvedHimnoUrl = himnoVideoUrl.trim() || DEFAULT_HIMNO_VIDEO_URL;
  const [draftInstUrl, setDraftInstUrl] = useState(resolvedInstitutionalUrl);
  const [draftHimnoUrl, setDraftHimnoUrl] = useState(resolvedHimnoUrl);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const currentUrl = activeVideo === 'himno' ? resolvedHimnoUrl : resolvedInstitutionalUrl;
  const parsed = parseYouTubeUrl(currentUrl);

  useEffect(() => {
    setDraftInstUrl(institutionalVideoUrl.trim() || DEFAULT_INSTITUTIONAL_VIDEO_URL);
    setDraftHimnoUrl(himnoVideoUrl.trim() || DEFAULT_HIMNO_VIDEO_URL);
    setFeedback(null);
  }, [institutionalVideoUrl, himnoVideoUrl]);

  const handleQuickSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaveVideos) return;
    if (draftInstUrl.trim() && !parseYouTubeUrl(draftInstUrl).valid) {
      setFeedback('El enlace de Presentación Institucional no es una URL válida de YouTube.');
      return;
    }
    if (draftHimnoUrl.trim() && !parseYouTubeUrl(draftHimnoUrl).valid) {
      setFeedback('El enlace del Himno del SENA no es una URL válida de YouTube.');
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      await onSaveVideos(draftHimnoUrl, draftInstUrl);
      setFeedback('Enlaces multimedia guardados en la nube para toda la Ficha.');
    } catch {
      setFeedback('No fue posible guardar los enlaces. Verifica tu sesión de instructor.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCE3DE] dark:border-[#26352C] pb-4">
        <div>
          <p className="text-xs font-medium text-[#2A7D00] dark:text-[#57D121]">
            04. Recursos Audiovisuales
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1A14] dark:text-[#EDF2EE] mt-1">
            Presentación Institucional e Himno del SENA
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Videos institucionales del SENA"
          className="inline-flex items-center gap-1 p-1 bg-[#EEF2EF] dark:bg-[#131D17] border border-transparent dark:border-[#26352C] rounded-lg self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeVideo === 'institucional'}
            onClick={() => setActiveVideo('institucional')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeVideo === 'institucional'
                ? 'bg-white dark:bg-[#1E2D24] text-[#0F1A14] dark:text-[#EDF2EE] shadow-sm'
                : 'text-[#4A5950] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE]'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>Presentación Institucional</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeVideo === 'himno'}
            onClick={() => setActiveVideo('himno')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeVideo === 'himno'
                ? 'bg-white dark:bg-[#1E2D24] text-[#0F1A14] dark:text-[#EDF2EE] shadow-sm'
                : 'text-[#4A5950] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE]'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span>Himno del SENA</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Video Player Stage */}
        <div className="lg:col-span-7 bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-5 sm:p-6 space-y-4">
          {parsed.valid && parsed.embedUrl ? (
            <div className="space-y-2.5">
              <div className="aspect-video w-full rounded-lg overflow-hidden border border-[#E2E8E4] dark:border-[#26352C] bg-black">
                <iframe
                  src={parsed.embedUrl}
                  title={
                    activeVideo === 'himno'
                      ? 'Video oficial del Himno del SENA'
                      : 'Video de Presentación Institucional SENA'
                  }
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#54645B] dark:text-[#A6B5AC]">
                <span>
                  {activeVideo === 'himno'
                    ? 'Himno oficial del SENA'
                    : 'Presentación Institucional SENA (@SENAComunica)'}
                </span>
                <div className="flex items-center gap-3">
                  {activeVideo === 'institucional' &&
                    parsed.videoId === 'oDgXh1Hehvw' && (
                      <a
                        href={DEFAULT_INSTITUTIONAL_SHORT_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[#425249] dark:text-[#B9C7BF] hover:underline"
                      >
                        <span>{DEFAULT_INSTITUTIONAL_SHORT_URL.replace('https://', '')}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  {activeVideo === 'himno' &&
                    parsed.videoId === 'KD5wULG4PcY' && (
                      <a
                        href={DEFAULT_HIMNO_SHORT_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[#425249] dark:text-[#B9C7BF] hover:underline"
                      >
                        <span>{DEFAULT_HIMNO_SHORT_URL.replace('https://', '')}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  {parsed.watchUrl && (
                    <a
                      href={parsed.watchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#00324D] dark:text-[#8CD0F2] hover:underline"
                    >
                      <span>Abrir en YouTube</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="aspect-video w-full rounded-lg border border-dashed border-[#CBD4CE] dark:border-[#2E4035] bg-[#F4F7F5] dark:bg-[#0E1712] flex flex-col items-center justify-center p-6 text-center space-y-3">
              {activeVideo === 'himno' ? (
                <Music className="w-9 h-9 text-[#2A7D00] dark:text-[#57D121]" />
              ) : (
                <Film className="w-9 h-9 text-[#00324D] dark:text-[#5BA8D6]" />
              )}
              <div className="max-w-md space-y-1">
                <p className="text-sm font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                  {activeVideo === 'himno'
                    ? 'Video del Himno del SENA pendiente de enlace'
                    : 'Video de Presentación Institucional pendiente de enlace'}
                </p>
                <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">
                  El instructor de la Ficha puede pegar el enlace oficial de YouTube en su panel o
                  directamente aquí abajo para proyectarlo a todo el grupo.
                </p>
              </div>
              <a
                href="https://www.youtube.com/@SENAComunica"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#00324D] dark:text-[#9CD4F0] bg-[#EAF2F6] dark:bg-[#122634] hover:bg-[#DCE9F0] dark:hover:bg-[#193345] rounded-lg transition-colors"
              >
                <span>Buscar en canal oficial @SENAComunica</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {isOwnerInstructor && onSaveVideos && (
            <form
              onSubmit={handleQuickSave}
              className="border-t border-[#E6ECE8] dark:border-[#223027] pt-4 space-y-3"
            >
              <p className="text-xs font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                Configurar enlaces de YouTube para esta Ficha
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="inline-inst-video"
                    className="block text-xs text-[#54645B] dark:text-[#A6B5AC] mb-1"
                  >
                    URL Presentación Institucional
                  </label>
                  <input
                    id="inline-inst-video"
                    type="text"
                    value={draftInstUrl}
                    onChange={(e) => setDraftInstUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-[#F7F8F7] dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="inline-himno-video"
                    className="block text-xs text-[#54645B] dark:text-[#A6B5AC] mb-1"
                  >
                    URL Himno del SENA
                  </label>
                  <input
                    id="inline-himno-video"
                    type="text"
                    value={draftHimnoUrl}
                    onChange={(e) => setDraftHimnoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-3 py-2 text-xs border border-[#DCE3DE] dark:border-[#2C3D32] rounded-lg bg-[#F7F8F7] dark:bg-[#0E1712] text-[#0F1A14] dark:text-[#EDF2EE]"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                {feedback ? (
                  <span className="text-xs text-[#2A7D00] dark:text-[#57D121]">{feedback}</span>
                ) : (
                  <span className="text-xs text-[#54645B] dark:text-[#A6B5AC]">
                    Acepta enlaces de youtube.com, youtu.be o ID de video.
                  </span>
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Guardando...' : 'Guardar videos'}</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Companion Synchronized Guide */}
        <div className="lg:col-span-5 bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 space-y-4">
          {activeVideo === 'himno' ? (
            <>
              <div>
                <p className="text-xs font-medium text-[#2A7D00] dark:text-[#57D121]">
                  Letra oficial para acompañar el video
                </p>
                <h3 className="text-lg font-bold text-[#0F1A14] dark:text-[#EDF2EE] mt-0.5">
                  Himno del SENA
                </h3>
                <p className="text-xs text-[#54645B] dark:text-[#A6B5AC] mt-0.5">
                  Letra: Luis Alfredo Sarmiento · Música: Daniel Marles
                </p>
              </div>
              <div className="divide-y divide-[#E6ECE8] dark:divide-[#223027] border-t border-[#E6ECE8] dark:border-[#223027]">
                {HIMNO_STANZAS.map((stanza) => (
                  <div key={stanza.label} className="py-3 space-y-1">
                    <p className="text-xs font-semibold text-[#2A7D00] dark:text-[#57D121]">
                      {stanza.label}
                    </p>
                    <p className="text-sm text-[#2E3B33] dark:text-[#D5E0D9] leading-relaxed">
                      {stanza.lines}
                    </p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div>
                <p className="text-xs font-medium text-[#2A7D00] dark:text-[#57D121]">
                  Guía de observación audiovisual
                </p>
                <h3 className="text-lg font-bold text-[#0F1A14] dark:text-[#EDF2EE] mt-0.5">
                  Ejes de la Presentación Institucional
                </h3>
                <p className="text-xs text-[#54645B] dark:text-[#A6B5AC] mt-0.5">
                  Puntos clave para socializar con tu ficha al finalizar el video.
                </p>
              </div>
              <div className="divide-y divide-[#E6ECE8] dark:divide-[#223027] border-t border-[#E6ECE8] dark:border-[#223027]">
                {INSTITUTIONAL_CHAPTERS.map((chap) => (
                  <div key={chap.title} className="py-3.5 space-y-1">
                    <p className="text-sm font-semibold text-[#0F1A14] dark:text-[#EDF2EE]">
                      {chap.title}
                    </p>
                    <p className="text-xs text-[#425249] dark:text-[#B9C7BF] leading-relaxed">
                      {chap.detail}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
