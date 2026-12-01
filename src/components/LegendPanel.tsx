import React from 'react';
import { LayerVisibility, KPIStats, ProgramYear } from '../types';
import { APP_CONFIG } from '../config';

interface LegendPanelProps {
  layers: LayerVisibility;
  onToggleLayer: (key: keyof LayerVisibility) => void;
  stats?: KPIStats;
  selectedYear?: ProgramYear;
}

export const LegendPanel: React.FC<LegendPanelProps> = ({
  layers,
  onToggleLayer,
  stats,
  selectedYear = APP_CONFIG.year
}) => {
  const isDraft = APP_CONFIG.programs[selectedYear]?.isDraft;
  const shortYear = String(selectedYear).slice(-2);

  return (
    <div className="flex flex-col gap-3 p-3.5 rounded-2xl bg-white border border-ink/8 shadow-card text-xs">
      {/* Header Tematizzazione GIS */}
      <div className="pb-2 border-b border-ink/8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-black text-ink tracking-tight uppercase text-[11px]">
            <i className="ph-bold ph-palette text-teal text-sm"></i>
            <span>TEMATIZZAZIONE GIS PIANO {selectedYear}</span>
          </div>
          <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase border ${
            isDraft
              ? 'bg-amber-50 text-amber-800 border-amber-200'
              : 'bg-teal-surface text-teal border-teal/20'
          }`}>
            {isDraft ? 'Bozza' : 'SIT Ufficiale'}
          </span>
        </div>
        <span className="text-[10px] text-ink-muted font-medium mt-0.5 block">
          Tematizzazione bivariata per tipologia d'intervento e persistenza
        </span>
      </div>

      {/* 1. TIPO DI INTERVENTO (Determina il Colore del Simbolo) */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-black uppercase tracking-wider text-ink-muted block">
          TIPO DI INTERVENTO (COLORE)
        </span>

        {/* Nuovo impianto (Rosso) */}
        <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-red-50/70 border border-red-200">
          <div className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full bg-red-500 border border-white shadow-xs shrink-0"></span>
            <span className="font-bold text-ink text-[11px]">Nuovo impianto</span>
          </div>
          {stats && (
            <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-red-100 text-red-700">
              {stats.nuovoImpiantoCount}
            </span>
          )}
        </div>

        {/* Potenziamento (Arancione) */}
        <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-orange-50/70 border border-orange-200">
          <div className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full bg-orange-500 border border-white shadow-xs shrink-0"></span>
            <span className="font-bold text-ink text-[11px]">Potenziamento</span>
          </div>
          {stats && (
            <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-orange-100 text-orange-800">
              {stats.potenziamentoCount}
            </span>
          )}
        </div>

        {/* Co-siting (Blu) */}
        <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-blue-50/70 border border-blue-200">
          <div className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full bg-blue-600 border border-white shadow-xs shrink-0"></span>
            <span className="font-bold text-ink text-[11px]">Co-siting</span>
          </div>
          {stats && (
            <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-blue-100 text-blue-800">
              {stats.coSitingCount}
            </span>
          )}
        </div>

        {/* Delocalizzazione (Viola) */}
        <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-purple-50/70 border border-purple-200">
          <div className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full bg-purple-600 border border-white shadow-xs shrink-0"></span>
            <span className="font-bold text-ink text-[11px]">Delocalizzazione</span>
          </div>
          {stats && (
            <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-purple-100 text-purple-800">
              {stats.delocalizzazioneCount}
            </span>
          )}
        </div>
      </div>

      {/* 2. PERSISTENZA NEL PIANO (Determina la Forma del Simbolo) */}
      <div className="space-y-1.5 pt-1.5 border-t border-ink/8">
        <span className="text-[10px] font-black uppercase tracking-wider text-ink-muted block">
          PERSISTENZA NEL PIANO (FORMA)
        </span>

        {/* Nuova proposta (Cerchio) */}
        <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-surface-subtle border border-ink/10">
          <div className="flex items-center gap-2">
            <svg width="18" height="18" viewBox="0 0 24 24" className="shrink-0">
              <circle cx="12" cy="12" r="9" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2.5" />
            </svg>
            <span className="font-bold text-ink text-[11px]">Nuova proposta (NO)</span>
          </div>
          <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-pink-100 text-srb-fuchsia">
            Cerchio ●
          </span>
        </div>

        {/* Già nel piano precedente (Triangolo) */}
        <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-surface-subtle border border-ink/10">
          <div className="flex items-center gap-2">
            <svg width="18" height="18" viewBox="0 0 24 24" className="shrink-0">
              <polygon points="12,3 22,21 2,21" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
            </svg>
            <span className="font-bold text-ink text-[11px]">Già nel piano precedente (SI)</span>
          </div>
          <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-slate-200 text-slate-700">
            Triangolo ▲
          </span>
        </div>

        {/* Sito Puntuale Istanza (Pin) - visibile quando presenti siti puntuali */}
        {(!stats || stats.sitiPuntuali > 0) && (
          <div className="flex items-center justify-between py-1 px-2 rounded-lg bg-sky-50/60 border border-sky-200">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 flex items-center justify-center text-sky-600">
                <i className="ph-fill ph-map-pin text-base"></i>
              </div>
              <span className="font-bold text-sky-900 text-[11px]">Sito puntuale (Istanza)</span>
            </div>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-sky-100 text-sky-800">
              Pin 📍
            </span>
          </div>
        )}
      </div>

      {/* 2b. IMPIANTI ESISTENTI / AUTORIZZATI (disponibile su Bozza 2027) */}
      {stats && stats.impiantiEsistenti > 0 && (
        <div className="space-y-1.5 pt-1.5 border-t border-ink/8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-[3px] rotate-45 bg-emerald-700 border border-white shadow-xs shrink-0"></span>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-ink-muted block leading-tight">
                  IMPIANTI ESISTENTI CENSITI
                </span>
                <span className="text-[10px] text-ink font-semibold">
                  Autorizzati / in corso ({stats.impiantiEsistenti})
                </span>
              </div>
            </div>
            <button
              onClick={() => onToggleLayer('impiantiEsistenti')}
              className={`px-2 py-0.5 rounded text-[9.5px] font-extrabold transition-colors ${
                layers.impiantiEsistenti
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {layers.impiantiEsistenti ? 'Attivo' : 'Nascosto'}
            </button>
          </div>
        </div>
      )}

      {/* 3. ETICHETTA (Codice univoco proposta) */}
      <div className="space-y-1.5 pt-1.5 border-t border-ink/8">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-ink-muted block">
              ETICHETTA CARTOGRAFICA
            </span>
            <span className="text-[10.5px] text-ink font-semibold">
              Codice univoco (es. <span className="text-teal font-extrabold">RE-{shortYear}-xxx</span>)
            </span>
          </div>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={layers.etichette}
              onChange={() => onToggleLayer('etichette')}
              className="rounded text-teal focus:ring-teal h-4 w-4 cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* 4. RIEPILOGO STATISTICO */}
      {stats && (
        <div className="pt-1.5 border-t border-ink/8 space-y-1.5">
          <span className="text-[10px] font-black uppercase tracking-wider text-ink-muted block">
            RIEPILOGO PROPOSTE
          </span>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <div className="p-2 rounded-xl bg-surface-subtle border border-ink/8 flex items-center justify-between">
              <span className="text-[10px] text-ink-muted font-bold">Totali:</span>
              <span className="text-sm font-black text-ink">{stats.totaleAree + stats.sitiPuntuali}</span>
            </div>
            <div className="p-2 rounded-xl bg-pink-50/70 border border-srb-fuchsia/20 flex items-center justify-between">
              <span className="text-[10px] text-srb-fuchsia font-bold">Nuove Piano:</span>
              <span className="text-sm font-black text-srb-fuchsia">{stats.nuoveAree}</span>
            </div>
          </div>
        </div>
      )}

      {/* 5. BUFFER AREA DI RICERCA 150m */}
      <div className="pt-1.5 border-t border-ink/8 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-wider text-ink-muted">
            Area di Ricerca (Buffer R = 150 m)
          </span>
          <button
            onClick={() => onToggleLayer('buffer150m')}
            className={`px-2 py-0.5 rounded text-[9.5px] font-extrabold transition-colors ${
              layers.buffer150m
                ? 'bg-teal text-white'
                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
            }`}
          >
            {layers.buffer150m ? 'Attivo' : 'Nascosto'}
          </button>
        </div>

        <div className="p-2 rounded-xl bg-teal-soft/60 border border-teal/20 text-[9.5px] text-ink-muted leading-tight italic">
          “L’area evidenziata rappresenta l’ambito territoriale di ricerca del sito (Raggio 150 m, Diametro 300 m).
          Non costituisce rappresentazione della copertura radio o di livelli di campo elettromagnetico.”
        </div>
      </div>
    </div>
  );
};
