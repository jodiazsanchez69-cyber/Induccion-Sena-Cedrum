import React from 'react';
import { LogOut, Moon, Plus, Sun } from 'lucide-react';
import { SenaLogo } from './SenaLogo.tsx';
import type { UserRole } from '../types/session.ts';

export type AppSection = 'identidad' | 'reglamento' | 'envivo' | 'evaluacion' | 'instructor';

interface HeaderProps {
  enteredRole: UserRole;
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  sessionCode: string;
  onOpenSessionModal: () => void;
  onOpenNewFicha: () => void;
  onExitRole: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const APPRENTICE_NAV_ITEMS: Array<{ id: AppSection; label: string }> = [
  { id: 'identidad', label: 'Identidad' },
  { id: 'reglamento', label: 'Reglamento' },
  { id: 'envivo', label: 'En Vivo' },
  { id: 'evaluacion', label: 'Evaluación' },
];

const INSTRUCTOR_NAV_ITEMS: Array<{ id: AppSection; label: string }> = [
  { id: 'instructor', label: 'Panel Instructor' },
  { id: 'envivo', label: 'En Vivo' },
  { id: 'identidad', label: 'Identidad' },
  { id: 'reglamento', label: 'Reglamento' },
  { id: 'evaluacion', label: 'Evaluación' },
];

export const Header: React.FC<HeaderProps> = ({
  enteredRole,
  activeSection,
  onNavigate,
  sessionCode,
  onOpenSessionModal,
  onOpenNewFicha,
  onExitRole,
  isDark,
  onToggleTheme,
}) => {
  const navItems = enteredRole === 'instructor' ? INSTRUCTOR_NAV_ITEMS : APPRENTICE_NAV_ITEMS;
  const homeSection: AppSection = enteredRole === 'instructor' ? 'instructor' : 'identidad';

  return (
    <header className="sticky top-0 z-30 bg-[#F7F8F7]/95 dark:bg-[#0B120E]/95 backdrop-blur-sm border-b border-[#DCE3DE] dark:border-[#223027] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-8">
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            onNavigate(homeSection);
          }}
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0F1A14] dark:text-[#EDF2EE] whitespace-nowrap shrink-0 font-[var(--font-display)]"
        >
          <SenaLogo className="w-7 h-7 shrink-0" />
          <span>Inducción SENA</span>
        </a>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  isActive
                    ? 'text-[#2A7D00] dark:text-[#57D121] border-[#2A7D00] dark:border-[#57D121]'
                    : 'text-[#4A5950] dark:text-[#A6B5AC] border-transparent hover:text-[#0F1A14] dark:hover:text-[#EDF2EE] hover:border-[#C2CCC5] dark:hover:border-[#394A40]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {enteredRole === 'instructor' && (
            <button
              type="button"
              onClick={onOpenNewFicha}
              title="Crear nueva ficha con su número de identificación"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nueva Ficha</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSessionModal}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer font-mono tabular-nums min-h-[36px]"
          >
            Ficha {sessionCode}
          </button>

          <button
            type="button"
            onClick={onExitRole}
            title="Salir y volver a la selección de rol"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#DCE3DE] dark:border-[#2C3D32] bg-white dark:bg-[#131D17] text-[#1E2923] dark:text-[#EDF2EE] hover:bg-[#EEF2EF] dark:hover:bg-[#1B2920] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Salir</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-pressed={isDark}
            title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#DCE3DE] dark:border-[#2C3D32] bg-white dark:bg-[#131D17] text-[#1E2923] dark:text-[#EDF2EE] hover:bg-[#EEF2EF] dark:hover:bg-[#1B2920] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
          >
            {isDark ? (
              <Sun className="w-3.5 h-3.5 text-[#FACC15]" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[#00324D]" />
            )}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden flex items-center gap-4 overflow-x-auto px-4 py-2 border-t border-[#E6ECE8] dark:border-[#1E2A23] text-xs font-medium"
      >
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-1 whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'text-[#2A7D00] dark:text-[#57D121] font-semibold'
                  : 'text-[#4A5950] dark:text-[#A6B5AC]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
