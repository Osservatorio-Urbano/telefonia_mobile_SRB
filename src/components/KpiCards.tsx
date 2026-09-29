import React from 'react';
import { KPIStats } from '../types';

interface KpiCardsProps {
  stats: KPIStats;
  compact?: boolean;
}

export const KpiCards: React.FC<KpiCardsProps> = ({ stats, compact = false }) => {
  if (compact) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 w-full">
        {/* Totale Aree */}
        <div className="flex items-center gap-2 p-2 rounded-xl bg-white border border-ink/8 shadow-xs">
          <div className="h-7 w-7 rounded-lg bg-teal-surface text-teal flex items-center justify-center shrink-0">
            <i className="ph-bold ph-broadcast text-sm"></i>
          </div>
          <div>
            <div className="text-base font-black text-ink leading-tight">{stats.totaleAree}</div>
            <div className="text-[9px] font-bold uppercase text-ink-muted leading-tight">Aree Totali</div>
          </div>
        </div>

        {/* Nuove Aree 2026 */}
        <div className="flex items-center gap-2 p-2 rounded-xl bg-white border border-srb-fuchsia/20 shadow-xs">
          <div className="h-7 w-7 rounded-lg bg-pink-50 text-srb-fuchsia flex items-center justify-center shrink-0">
            <i className="ph-bold ph-sparkle text-sm"></i>
          </div>
          <div>
            <div className="text-base font-black text-srb-fuchsia leading-tight">{stats.nuoveAree}</div>
            <div className="text-[9px] font-bold uppercase text-ink-muted leading-tight">Nuove 2026</div>
          </div>
        </div>

        {/* Già Presenti */}
        <div className="flex items-center gap-2 p-2 rounded-xl bg-white border border-ink/8 shadow-xs">
          <div className="h-7 w-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <i className="ph-bold ph-clock-counter-clockwise text-sm"></i>
          </div>
          <div>
            <div className="text-base font-black text-slate-700 leading-tight">{stats.giaPresenti}</div>
            <div className="text-[9px] font-bold uppercase text-ink-muted leading-tight">Già Presenti</div>
          </div>
        </div>

        {/* Siti Puntuali */}
        <div className="flex items-center gap-2 p-2 rounded-xl bg-white border border-sky-200 shadow-xs">
          <div className="h-7 w-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <i className="ph-bold ph-map-pin text-sm"></i>
          </div>
          <div>
            <div className="text-base font-black text-sky-700 leading-tight">{stats.sitiPuntuali}</div>
            <div className="text-[9px] font-bold uppercase text-ink-muted leading-tight">Siti Puntuali</div>
          </div>
        </div>

        {/* Ambiti Interessati */}
        <div className="flex items-center gap-2 p-2 rounded-xl bg-white border border-ink/8 shadow-xs col-span-2 sm:col-span-1">
          <div className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <i className="ph-bold ph-polygon text-sm"></i>
          </div>
          <div>
            <div className="text-base font-black text-indigo-700 leading-tight">{stats.ambitiInteressati} <span className="text-xs font-semibold text-ink-muted">/ 9</span></div>
            <div className="text-[9px] font-bold uppercase text-ink-muted leading-tight">Ambiti</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2.5 w-full">
      {/* 1. Totale Aree di Ricerca */}
      <div className="p-3 rounded-2xl bg-white border border-ink/8 shadow-card flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted">
            Aree di Ricerca
          </span>
          <span className="h-7 w-7 rounded-full bg-teal-surface text-teal flex items-center justify-center">
            <i className="ph-bold ph-broadcast text-xs"></i>
          </span>
        </div>
        <div className="mt-1 flex items-baseline gap-1">
          <span className="text-2xl md:text-3xl font-black tracking-tight text-ink">
            {stats.totaleAree}
          </span>
          <span className="text-xs font-bold text-teal">aree</span>
        </div>
        <div className="text-[10px] text-ink-muted font-medium mt-0.5">
          Buffer geografico R = 150 m
        </div>
      </div>

      {/* 2. Nuove Aree 2026 */}
      <div className="p-3 rounded-2xl bg-white border border-srb-fuchsia/20 shadow-card flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-srb-fuchsia">
            Novità 2026
          </span>
          <span className="h-7 w-7 rounded-full bg-pink-50 text-srb-fuchsia flex items-center justify-center">
            <i className="ph-bold ph-sparkle text-xs"></i>
          </span>
        </div>
        <div className="mt-1 flex items-baseline gap-1">
          <span className="text-2xl md:text-3xl font-black tracking-tight text-srb-fuchsia">
            {stats.nuoveAree}
          </span>
          <span className="text-xs font-bold text-pink-600">nuove</span>
        </div>
        <div className="text-[10px] text-ink-muted font-medium mt-0.5">
          Non presenti nel 2025
        </div>
      </div>

      {/* 3. Già presenti dal Programma 2025 */}
      <div className="p-3 rounded-2xl bg-white border border-ink/8 shadow-card flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted">
            Già Presenti
          </span>
          <span className="h-7 w-7 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center">
            <i className="ph-bold ph-clock-counter-clockwise text-xs"></i>
          </span>
        </div>
        <div className="mt-1 flex items-baseline gap-1">
          <span className="text-2xl md:text-3xl font-black tracking-tight text-slate-800">
            {stats.giaPresenti}
          </span>
          <span className="text-xs font-bold text-slate-500">persistenti</span>
        </div>
        <div className="text-[10px] text-ink-muted font-medium mt-0.5">
          Confermate da Prog. 2025
        </div>
      </div>

      {/* 4. Siti Puntuali Oggetto di Istanza */}
      <div className="p-3 rounded-2xl bg-white border border-sky-200 shadow-card flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700">
            Siti Puntuali
          </span>
          <span className="h-7 w-7 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center">
            <i className="ph-bold ph-map-pin text-xs"></i>
          </span>
        </div>
        <div className="mt-1 flex items-baseline gap-1">
          <span className="text-2xl md:text-3xl font-black tracking-tight text-sky-600">
            {stats.sitiPuntuali}
          </span>
          <span className="text-xs font-bold text-sky-700">istanze</span>
        </div>
        <div className="text-[10px] text-ink-muted font-medium mt-0.5">
          Istanze avviate nel 2025
        </div>
      </div>
    </div>
  );
};
