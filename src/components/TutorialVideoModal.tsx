import React, { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  Maximize2,
  Minimize2,
  Move,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';

export const TUTORIAL_VIDEO_ID = '1TFRS5KG8CpEe9tg5eXr5SZjtGcSUZB97EtLCAq951EY';
export const TUTORIAL_ORIGINAL_URL = `https://docs.google.com/videos/d/${TUTORIAL_VIDEO_ID}/edit?usp=drive_link`;
export const TUTORIAL_VIDS_PLAY_URL = `https://docs.google.com/videos/d/${TUTORIAL_VIDEO_ID}/play`;
export const TUTORIAL_DRIVE_PREVIEW_URL = `https://drive.google.com/file/d/${TUTORIAL_VIDEO_ID}/preview`;

type PlayerSource = 'vids' | 'drive';

interface TutorialVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TutorialVideoModal: React.FC<TutorialVideoModalProps> = ({ isOpen, onClose }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isCompact, setIsCompact] = useState(false);
  const [playerSource, setPlayerSource] = useState<PlayerSource>('vids');
  const [reloadCount, setReloadCount] = useState(0);
  const [isLoadingFrame, setIsLoadingFrame] = useState(true);

  // Floating window drag offset (in px from default anchor)
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragStateRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    dragging: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const windowRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setIsPlaying(true);
    setIsLoadingFrame(true);
    setDragOffset({ x: 0, y: 0 });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current.dragging) return;
      const dx = e.clientX - dragStateRef.current.startX;
      const dy = e.clientY - dragStateRef.current.startY;
      const maxX = Math.max(120, Math.floor(window.innerWidth * 0.42));
      const maxY = Math.max(120, Math.floor(window.innerHeight * 0.38));
      setDragOffset({
        x: Math.max(-maxX, Math.min(maxX, dragStateRef.current.originX + dx)),
        y: Math.max(-maxY, Math.min(maxY, dragStateRef.current.originY + dy)),
      });
    };

    const handlePointerUp = () => {
      dragStateRef.current.dragging = false;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  if (!isOpen) return null;

  const activeSrc =
    playerSource === 'vids' ? TUTORIAL_VIDS_PLAY_URL : TUTORIAL_DRIVE_PREVIEW_URL;

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Ignore drag start when clicking action buttons inside the title bar
    if ((e.target as HTMLElement).closest('button, a')) return;
    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: dragOffset.x,
      originY: dragOffset.y,
    };
  };

  const handleTogglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleRestart = () => {
    setIsPlaying(true);
    setIsLoadingFrame(true);
    setReloadCount((prev) => prev + 1);
  };

  const handleSwitchSource = (next: PlayerSource) => {
    if (next === playerSource) return;
    setPlayerSource(next);
    setIsPlaying(true);
    setIsLoadingFrame(true);
    setReloadCount((prev) => prev + 1);
  };

  const handleToggleCompact = () => {
    setIsCompact((prev) => !prev);
    setDragOffset({ x: 0, y: 0 });
  };

  const handleFullscreen = () => {
    const target = stageRef.current || windowRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
      return;
    }
    if (typeof target.requestFullscreen === 'function') {
      void target.requestFullscreen().catch(() => {});
    }
  };

  return (
    <>
      {/* Subtle backdrop only in expanded mode; compact floating mode keeps the landing form interactive */}
      {!isCompact && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px] transition-opacity"
        />
      )}

      <div
        className={
          isCompact
            ? 'fixed bottom-4 right-4 z-50 pointer-events-none'
            : 'fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none'
        }
      >
        <div
          ref={windowRef}
          role="dialog"
          aria-modal={!isCompact}
          aria-labelledby="tutorial-floating-title"
          style={{
            transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)`,
          }}
          className={
            isCompact
              ? 'pointer-events-auto w-[390px] max-w-[calc(100vw-2rem)] bg-white dark:bg-[#131D17] border border-[#C8D3CC] dark:border-[#2C3D32] rounded-xl shadow-2xl overflow-hidden'
              : 'pointer-events-auto w-[780px] max-w-full bg-white dark:bg-[#131D17] border border-[#C8D3CC] dark:border-[#2C3D32] rounded-xl shadow-2xl overflow-hidden'
          }
        >
        {/* Draggable Floating Window Title Bar */}
        <div
          onPointerDown={handleHeaderPointerDown}
          className="flex items-center justify-between gap-3 px-4 py-3 bg-[#F4F7F5] dark:bg-[#0E1712] border-b border-[#DCE3DE] dark:border-[#26352C] cursor-grab active:cursor-grabbing select-none"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Move className="w-4 h-4 text-[#2A7D00] dark:text-[#57D121] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2
                id="tutorial-floating-title"
                className="text-xs sm:text-sm font-bold text-[#0F1A14] dark:text-[#EDF2EE] truncate"
              >
                Tutorial de ingreso para aprendices SENA
              </h2>
              {!isCompact && (
                <p className="text-[11px] text-[#54645B] dark:text-[#A6B5AC] truncate">
                  Ventana flotante · Arrastra esta barra para mover o minimiza para llenar tus datos
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleToggleCompact}
              title={isCompact ? 'Ampliar ventana flotante' : 'Minimizar a ventana compacta'}
              aria-label={isCompact ? 'Ampliar ventana flotante' : 'Minimizar a ventana compacta'}
              className="p-2 rounded-lg text-[#4A5950] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE] hover:bg-[#E5ECE7] dark:hover:bg-[#1B2920] transition-colors cursor-pointer"
            >
              {isCompact ? (
                <Maximize2 className="w-3.5 h-3.5" />
              ) : (
                <PictureInPicture2 className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              title="Cerrar tutorial"
              aria-label="Cerrar tutorial"
              className="p-2 rounded-lg text-[#4A5950] dark:text-[#A6B5AC] hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] hover:bg-[#E5ECE7] dark:hover:bg-[#1B2920] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Video Viewport Stage */}
        <div ref={stageRef} className="relative aspect-video w-full bg-[#0A100D]">
          {isPlaying ? (
            <>
              {isLoadingFrame && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs text-[#D5E0D9] bg-[#0B120E]">
                  <span>Cargando reproductor de video tutorial...</span>
                </div>
              )}
              <iframe
                key={`${playerSource}-${reloadCount}`}
                src={activeSrc}
                title="Video tutorial de ingreso a la plataforma Inducción SENA"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                onLoad={() => setIsLoadingFrame(false)}
                className="w-full h-full border-0 relative z-10"
              />
            </>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-[#0D1611]">
              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Reanudar tutorial</span>
              </button>
              <p className="text-xs text-[#A6B5AC] max-w-sm">
                Reproducción pausada. Puedes continuar viendo o minimizar esta ventana para ingresar tus
                datos en el formulario.
              </p>
            </div>
          )}
        </div>

        {/* Video Player Controls Bar */}
        <div className="px-4 py-3 bg-white dark:bg-[#131D17] border-t border-[#DCE3DE] dark:border-[#26352C] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[36px]"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pausar</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Reproducir</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E2923] dark:text-[#EDF2EE] bg-[#F2F5F3] dark:bg-[#1B2920] hover:bg-[#E4EBE6] dark:hover:bg-[#24362A] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar</span>
            </button>

            {!isCompact && (
              <button
                type="button"
                onClick={handleFullscreen}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E2923] dark:text-[#EDF2EE] bg-[#F2F5F3] dark:bg-[#1B2920] hover:bg-[#E4EBE6] dark:hover:bg-[#24362A] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[36px]"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Pantalla completa</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Player Engine Switcher */}
            <div
              role="group"
              aria-label="Modo de reproductor"
              className="inline-flex items-center gap-1 p-0.5 bg-[#EEF2EF] dark:bg-[#0E1712] border border-[#DCE3DE] dark:border-[#26352C] rounded-lg"
            >
              <button
                type="button"
                onClick={() => handleSwitchSource('vids')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  playerSource === 'vids'
                    ? 'bg-white dark:bg-[#1E2D24] text-[#0F1A14] dark:text-[#EDF2EE] shadow-xs'
                    : 'text-[#4A5950] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE]'
                }`}
              >
                Reproductor Vids
              </button>
              <button
                type="button"
                onClick={() => handleSwitchSource('drive')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  playerSource === 'drive'
                    ? 'bg-white dark:bg-[#1E2D24] text-[#0F1A14] dark:text-[#EDF2EE] shadow-xs'
                    : 'text-[#4A5950] dark:text-[#A6B5AC] hover:text-[#0F1A14] dark:hover:text-[#EDF2EE]'
                }`}
              >
                Vista Drive
              </button>
            </div>

            <a
              href={TUTORIAL_ORIGINAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#00324D] dark:text-[#9CD4F0] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Abrir original</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Compact Helper Footer */}
        {isCompact && (
          <div className="px-4 py-2 bg-[#FAFBF9] dark:bg-[#0E1712] border-t border-[#E6ECE8] dark:border-[#223027] flex items-center justify-between gap-2 text-[11px] text-[#54645B] dark:text-[#A6B5AC]">
            <span>Modo flotante compacto activo</span>
            <button
              type="button"
              onClick={handleToggleCompact}
              className="inline-flex items-center gap-1 font-semibold text-[#2A7D00] dark:text-[#57D121] hover:underline cursor-pointer whitespace-nowrap"
            >
              <Minimize2 className="w-3 h-3" />
              <span>Ampliar</span>
            </button>
          </div>
        )}
        </div>
      </div>
    </>
  );
};
