import React from 'react';
import { FilterState, AmbitoItem } from '../types';
import { APP_CONFIG } from '../config';

interface FiltersPanelProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  ambiti: AmbitoItem[];
  totalResults: number;
  compact?: boolean;
}

export const FiltersPanel: React.FC<FiltersPanelProps> = ({
  filters,
  onFilterChange,
  ambiti,
  totalResults,
  compact = false
}) => {
  const handleAmbitoClick = (ambito: string) => {
    onFilterChange({ ...filters, ambito });
  };

  const handleStatoClick = (stato: FilterState['stato']) => {
    onFilterChange({ ...filters, stato });
  };

  const handleTipoClick = (tipo: FilterState['tipo']) => {
    onFilterChange({ ...filters, tipo });
  };

  const handleTipoInterventoClick = (tipoIntervento: FilterState['tipoIntervento']) => {
    onFilterChange({ ...filters, tipoIntervento });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, searchQuery: e.target.value });
  };

  const handleResetFilters = () => {
    onFilterChange({
      ambito: 'TUTTI',
      stato: 'TUTTI',
      tipo: 'TUTTI',
      tipoIntervento: 'TUTTI',
      searchQuery: ''
    });
  };

  const hasActiveFilters =
    filters.ambito !== 'TUTTI' ||
    filters.stato !== 'TUTTI' ||
    filters.tipo !== 'TUTTI' ||
    filters.tipoIntervento !== 'TUTTI' ||
    filters.searchQuery.trim() !== '';

  if (compact) {
    return (
      <div className="flex flex-col gap-2 p-2.5 rounded-2xl bg-white border border-ink/8 shadow-card text-xs shrink-0">
        {/* Row 1: Search & Results Counter */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={filters.searchQuery}
              onChange={handleSearchChange}
              placeholder="Cerca codice (es. RE-26-001) o località..."
              className="w-full pl-7 pr-7 py-1 rounded-xl bg-surface-subtle border border-ink/10 text-xs font-semibold text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-1 focus:ring-teal/30 focus:border-teal"
            />
            <i className="ph-bold ph-magnifying-glass absolute left-2 top-2 text-xs text-ink-muted"></i>
            {filters.searchQuery && (
              <button
                onClick={() => onFilterChange({ ...filters, searchQuery: '' })}
                className="absolute right-2 top-1.5 text-ink-muted hover:text-ink"
              >
                <i className="ph-bold ph-x text-xs"></i>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-surface text-teal border border-teal/20">
              {totalResults} record
            </span>
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="px-2 py-0.5 rounded-lg text-[10px] font-bold text-srb-fuchsia hover:bg-pink-50 transition-colors"
                title="Azzera tutti i filtri"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Ambito Chips */}
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pb-0.5">
          <span className="text-[9.5px] font-extrabold uppercase text-ink-muted shrink-0 mr-0.5">
            Ambito:
          </span>
          {APP_CONFIG.ambitiList.map(amb => {
            const isSelected = filters.ambito === amb;
            return (
              <button
                key={amb}
                onClick={() => handleAmbitoClick(amb)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap transition-all shrink-0 ${
                  isSelected
                    ? 'bg-teal text-white shadow-xs'
                    : 'bg-surface-subtle hover:bg-surface-hover text-ink border border-ink/8'
                }`}
              >
                {amb}
              </button>
            );
          })}
        </div>

        {/* Row 3: Filtro TIPO DI INTERVENTO (I 4 Colori Istituzionali) */}
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pb-0.5 border-t border-ink/5 pt-1.5">
          <span className="text-[9.5px] font-extrabold uppercase text-ink-muted shrink-0 mr-0.5">
            Intervento:
          </span>
          <button
            onClick={() => handleTipoInterventoClick('TUTTI')}
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap transition-all shrink-0 ${
              filters.tipoIntervento === 'TUTTI'
                ? 'bg-slate-800 text-white'
                : 'bg-surface-subtle hover:bg-surface-hover text-ink border border-ink/8'
            }`}
          >
            Tutti
          </button>

          <button
            onClick={() => handleTipoInterventoClick('nuovo_impianto')}
            className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap transition-all shrink-0 ${
              filters.tipoIntervento === 'nuovo_impianto'
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-red-500 border border-white"></span>
            <span>Nuovo impianto</span>
          </button>

          <button
            onClick={() => handleTipoInterventoClick('potenziamento')}
            className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap transition-all shrink-0 ${
              filters.tipoIntervento === 'potenziamento'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-200'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-orange-500 border border-white"></span>
            <span>Potenziamento</span>
          </button>

          <button
            onClick={() => handleTipoInterventoClick('co_siting')}
            className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap transition-all shrink-0 ${
              filters.tipoIntervento === 'co_siting'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-blue-600 border border-white"></span>
            <span>Co-siting</span>
          </button>

          <button
            onClick={() => handleTipoInterventoClick('delocalizzazione')}
            className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap transition-all shrink-0 ${
              filters.tipoIntervento === 'delocalizzazione'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-purple-600 border border-white"></span>
            <span>Delocalizzazione</span>
          </button>
        </div>

        {/* Row 4: Filtro PERSISTENZA (Forma Cerchio / Triangolo) */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-ink/5">
          <span className="text-[9.5px] font-extrabold uppercase text-ink-muted shrink-0 mr-0.5">
            Persistenza:
          </span>
          <button
            onClick={() => handleStatoClick('TUTTI')}
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${
              filters.stato === 'TUTTI'
                ? 'bg-slate-800 text-white'
                : 'bg-surface-subtle hover:bg-surface-hover text-ink border border-ink/8'
            }`}
          >
            Tutte
          </button>
          <button
            onClick={() => handleStatoClick('nuova_area')}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${
              filters.stato === 'nuova_area'
                ? 'bg-pink-600 text-white'
                : 'bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200'
            }`}
          >
            <span>●</span>
            <span>Nuove (NO)</span>
          </button>
          <button
            onClick={() => handleStatoClick('gia_presente')}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${
              filters.stato === 'gia_presente'
                ? 'bg-slate-800 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-ink/10'
            }`}
          >
            <span>▲</span>
            <span>Già nel piano (SI)</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-3.5 rounded-2xl bg-white border border-ink/8 shadow-card text-xs">
      {/* Header Filtri con Reset e Contatore */}
      <div className="flex items-center justify-between pb-2 border-b border-ink/8">
        <div className="flex items-center gap-1.5 font-black text-ink tracking-tight uppercase text-[11px]">
          <i className="ph-bold ph-funnel text-teal text-sm"></i>
          <span>Filtri di Ricerca</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-surface text-teal border border-teal/20">
            {totalResults} risultati
          </span>
          {hasActiveFilters && (
            <button
              onClick={handleResetFilters}
              className="text-[10px] font-bold text-ink-muted hover:text-srb-fuchsia transition-colors"
              title="Azzera tutti i filtri"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* 1. Ricerca Testuale (Codice e Località) */}
      <div>
        <label className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted block mb-1">
          Cerca per Codice o Località
        </label>
        <div className="relative">
          <input
            type="text"
            value={filters.searchQuery}
            onChange={handleSearchChange}
            placeholder="Es. RE-26-001, Roncocesi, Codemondo..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-surface-subtle border border-ink/10 text-xs font-semibold text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal transition-all"
          />
          <i className="ph-bold ph-magnifying-glass absolute left-2.5 top-2.5 text-xs text-ink-muted"></i>
          {filters.searchQuery && (
            <button
              onClick={() => onFilterChange({ ...filters, searchQuery: '' })}
              className="absolute right-2 top-2 text-ink-muted hover:text-ink"
            >
              <i className="ph-bold ph-x text-xs"></i>
            </button>
          )}
        </div>
      </div>

      {/* 2. Filtro Ambiti Territoriali (A-H, Centro Storico) */}
      <div>
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted block mb-1.5">
          Ambito Territoriale
        </span>
        <div className="flex flex-wrap gap-1">
          {APP_CONFIG.ambitiList.map(amb => {
            const isSelected = filters.ambito === amb;
            return (
              <button
                key={amb}
                onClick={() => handleAmbitoClick(amb)}
                className={`px-2 py-1 rounded-lg text-[10.5px] font-bold transition-all ${
                  isSelected
                    ? 'bg-teal text-white shadow-xs'
                    : 'bg-surface-subtle hover:bg-surface-hover text-ink border border-ink/8'
                }`}
              >
                {amb}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Filtro Tipo di Intervento (Colori Mockup) */}
      <div>
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted block mb-1">
          Tipo di Intervento (Colore)
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => handleTipoInterventoClick('nuovo_impianto')}
            className={`flex items-center gap-1.5 py-1 px-2 rounded-lg text-[10.5px] font-bold transition-all ${
              filters.tipoIntervento === 'nuovo_impianto'
                ? 'bg-red-600 text-white'
                : 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200'
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-red-500 border border-white"></span>
            <span>Nuovo impianto</span>
          </button>

          <button
            onClick={() => handleTipoInterventoClick('potenziamento')}
            className={`flex items-center gap-1.5 py-1 px-2 rounded-lg text-[10.5px] font-bold transition-all ${
              filters.tipoIntervento === 'potenziamento'
                ? 'bg-orange-600 text-white'
                : 'bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200'
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-orange-500 border border-white"></span>
            <span>Potenziamento</span>
          </button>

          <button
            onClick={() => handleTipoInterventoClick('co_siting')}
            className={`flex items-center gap-1.5 py-1 px-2 rounded-lg text-[10.5px] font-bold transition-all ${
              filters.tipoIntervento === 'co_siting'
                ? 'bg-blue-600 text-white'
                : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200'
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-blue-600 border border-white"></span>
            <span>Co-siting</span>
          </button>

          <button
            onClick={() => handleTipoInterventoClick('delocalizzazione')}
            className={`flex items-center gap-1.5 py-1 px-2 rounded-lg text-[10.5px] font-bold transition-all ${
              filters.tipoIntervento === 'delocalizzazione'
                ? 'bg-purple-600 text-white'
                : 'bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200'
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-purple-600 border border-white"></span>
            <span>Delocalizzazione</span>
          </button>
        </div>
      </div>

      {/* 4. Filtro Persistenza nel Piano (Forma Mockup) */}
      <div>
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted block mb-1">
          Persistenza nel Piano (Forma)
        </span>
        <div className="grid grid-cols-3 gap-1">
          <button
            onClick={() => handleStatoClick('TUTTI')}
            className={`py-1 px-1.5 rounded-lg text-[10px] font-bold text-center transition-all ${
              filters.stato === 'TUTTI'
                ? 'bg-slate-800 text-white'
                : 'bg-surface-subtle hover:bg-surface-hover text-ink border border-ink/8'
            }`}
          >
            Tutte
          </button>
          <button
            onClick={() => handleStatoClick('nuova_area')}
            className={`flex items-center justify-center gap-1 py-1 px-1.5 rounded-lg text-[10px] font-bold text-center transition-all ${
              filters.stato === 'nuova_area'
                ? 'bg-pink-600 text-white'
                : 'bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200'
            }`}
          >
            <span>●</span>
            <span>Nuove (NO)</span>
          </button>
          <button
            onClick={() => handleStatoClick('gia_presente')}
            className={`flex items-center justify-center gap-1 py-1 px-1.5 rounded-lg text-[10px] font-bold text-center transition-all ${
              filters.stato === 'gia_presente'
                ? 'bg-slate-800 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-ink/10'
            }`}
          >
            <span>▲</span>
            <span>Già nel piano</span>
          </button>
        </div>
      </div>
    </div>
  );
};
