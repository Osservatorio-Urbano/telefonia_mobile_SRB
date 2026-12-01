import React from 'react';
import { ActivePage, ProgramYear } from '../types';

interface TopNavigationProps {
  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
  selectedYear: ProgramYear;
  onSelectYear: (year: ProgramYear) => void;
  onResetMap: () => void;
  onOpenCompareModal: () => void;
}

export const TopNavigation: React.FC<TopNavigationProps> = ({
  activePage,
  setActivePage,
  selectedYear,
  onSelectYear,
  onResetMap,
  onOpenCompareModal
}) => {
  return (
    <header className="z-30 w-full px-3 py-2 md:px-5 md:py-2.5 flex items-center justify-between gap-2 md:gap-3 bg-white/95 backdrop-blur-md shadow-card border-b border-ink/8 shrink-0 select-none">
      {/* Brand & Titles + Year Switcher */}
      <div className="flex items-center gap-2.5 md:gap-3">
        <a
          href="./"
          className="flex items-center gap-2.5 group outline-none"
          title="Comune di Reggio Emilia - Programma Stazioni Radio Base"
        >
          <img
            src="./reggio-emilia.png"
            alt="Comune di Reggio Emilia"
            className="h-8 md:h-9 w-auto object-contain"
          />
          <span className="h-6 w-[1px] bg-ink/15 hidden sm:block"></span>
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-1.5 leading-none">
              <span className="font-black text-sm md:text-base tracking-tight text-ink group-hover:text-teal transition-colors">
                <span className="text-teal font-black">REGGIO EMILIA</span> · SRB
              </span>
            </div>
            <span className="text-[9px] md:text-[10px] font-bold text-ink-muted uppercase tracking-wider mt-0.5 hidden sm:block">
              Programma Annuale Installazioni Fisse Telefonia Mobile
            </span>
          </div>
        </a>

        {/* Selettore Anno Programma (2026 Ufficiale / 2027 Bozza) */}
        <div
          className="flex items-center p-0.5 rounded-full bg-surface-subtle border border-ink/10 shadow-inner"
          title="Cambia annualità del Programma SRB"
        >
          <button
            onClick={() => onSelectYear(2026)}
            className={`px-2.5 py-1 rounded-full text-[10.5px] font-extrabold transition-all whitespace-nowrap ${
              selectedYear === 2026
                ? 'bg-teal text-white shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            2026
          </button>
          <button
            onClick={() => onSelectYear(2027)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-extrabold transition-all whitespace-nowrap ${
              selectedYear === 2027
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <span>2027</span>
            <span className={`px-1 py-0.2 rounded text-[8.5px] uppercase font-black ${
              selectedYear === 2027
                ? 'bg-white/20 text-white'
                : 'bg-amber-100 text-amber-800'
            }`}>
              Bozza
            </span>
          </button>
        </div>
      </div>

      {/* Center Nav Tabs */}
      <nav className="flex items-center gap-1 bg-surface-subtle p-1 rounded-full border border-ink/8 shadow-inner">
        <button
          onClick={() => setActivePage('piano')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
            activePage === 'piano'
              ? 'bg-teal text-white shadow-sm'
              : 'text-ink-muted hover:text-ink hover:bg-white/80'
          }`}
        >
          <i className="ph-bold ph-map-trifold text-sm"></i>
          <span className="hidden md:inline">1. QUADRO DI PIANO</span>
          <span className="md:hidden">Piano</span>
        </button>

        <button
          onClick={() => setActivePage('analisi')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
            activePage === 'analisi'
              ? 'bg-teal text-white shadow-sm'
              : 'text-ink-muted hover:text-ink hover:bg-white/80'
          }`}
        >
          <i className="ph-bold ph-chart-bar text-sm"></i>
          <span className="hidden md:inline">2. ANALISI TERRITORIALE</span>
          <span className="md:hidden">Analisi</span>
        </button>

        <button
          onClick={() => setActivePage('info')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
            activePage === 'info'
              ? 'bg-teal text-white shadow-sm'
              : 'text-ink-muted hover:text-ink hover:bg-white/80'
          }`}
        >
          <i className="ph-bold ph-info text-sm"></i>
          <span className="hidden md:inline">3. INFORMAZIONI</span>
          <span className="md:hidden">Info</span>
        </button>
      </nav>

      {/* Right Actions: Center Map & Multi-year Compare */}
      <div className="flex items-center gap-2">
        <button
          onClick={onOpenCompareModal}
          className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-surface hover:bg-teal-surface text-ink-muted hover:text-teal text-xs font-bold border border-ink/10 transition-all shadow-xs"
          title="Confronta con i Programmi Annuali precedenti e 2027 (Bozza)"
        >
          <i className="ph-bold ph-git-diff text-sm text-teal"></i>
          <span>Confronta Programmi</span>
        </button>

        <button
          onClick={onResetMap}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-surface hover:bg-surface-hover text-ink text-xs font-bold border border-ink/10 transition-all shadow-xs"
          title="Centra la mappa sul territorio comunale di Reggio Emilia"
        >
          <i className="ph-bold ph-arrows-out-cardinal text-sm text-ink-muted"></i>
          <span className="hidden sm:inline">Centra Comune</span>
        </button>
      </div>
    </header>
  );
};
