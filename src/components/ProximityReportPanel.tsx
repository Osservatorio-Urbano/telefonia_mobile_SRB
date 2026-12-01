import React, { useMemo, useState } from 'react';
import {
  AddressSearchPoint,
  ImpiantoEsistenteItem,
  ProgramYear,
  ProximityMatch,
  SRBItem,
} from '../types';
import { APP_CONFIG } from '../config';
import {
  exportProximityCsv,
  openPrintableProximityReport,
  ProximitySummary,
} from '../utils/proximity';

interface ProximityReportPanelProps {
  addressPoint: AddressSearchPoint;
  matches: ProximityMatch[];
  summary: ProximitySummary;
  selectedYear: ProgramYear;
  includeExisting: boolean;
  onToggleIncludeExisting: () => void;
  onSelectProposal: (item: SRBItem) => void;
  onSelectExistingSite: (site: ImpiantoEsistenteItem) => void;
  onClearAddress: () => void;
  compact?: boolean;
}

export const ProximityReportPanel: React.FC<ProximityReportPanelProps> = ({
  addressPoint,
  matches,
  summary,
  selectedYear,
  includeExisting,
  onToggleIncludeExisting,
  onSelectProposal,
  onSelectExistingSite,
  onClearAddress,
  compact = false,
}) => {
  const [quadrantFilter, setQuadrantFilter] = useState<'TUTTI' | 'N' | 'E' | 'S' | 'O'>('TUTTI');

  const visibleMatches = useMemo(() => {
    if (quadrantFilter === 'TUTTI') return matches;
    return matches.filter(m => m.quadrant === quadrantFilter);
  }, [matches, quadrantFilter]);

  const handleRowClick = (match: ProximityMatch) => {
    if (match.kind === 'proposta' && match.item) {
      onSelectProposal(match.item);
    } else if (match.kind === 'esistente' && match.existingSite) {
      onSelectExistingSite(match.existingSite);
    }
  };

  return (
    <div className="rounded-2xl bg-white border-2 border-indigo-400/70 shadow-card overflow-hidden flex flex-col">
      {/* Header Scheda */}
      <div className="px-3.5 py-2.5 bg-gradient-to-r from-indigo-600 to-teal text-white">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[9.5px] font-black uppercase tracking-wider text-white/85">
              <i className="ph-bold ph-radar text-xs"></i>
              <span>Censimento nel raggio di {addressPoint.radiusMeters} m</span>
            </div>
            <div className="text-xs md:text-sm font-black truncate mt-0.5" title={addressPoint.label}>
              {addressPoint.shortLabel}
            </div>
            <div className="text-[10px] text-white/80 font-medium">
              {addressPoint.coordinates[1].toFixed(5)}° N, {addressPoint.coordinates[0].toFixed(5)}° E
            </div>
          </div>

          <button
            type="button"
            onClick={onClearAddress}
            className="p-1 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors shrink-0"
            title="Chiudi analisi di prossimità"
          >
            <i className="ph-bold ph-x text-xs"></i>
          </button>
        </div>
      </div>

      {/* Azioni Rapide in evidenza: Stampa Planimetria/PDF ed Export CSV */}
      <div className="px-3 py-2 bg-indigo-50/70 border-b border-indigo-200/70 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() =>
            openPrintableProximityReport(
              addressPoint,
              matches,
              summary,
              selectedYear,
              includeExisting
            )
          }
          className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-extrabold transition-all shadow-xs"
          title="Apri scheda stampabile / PDF con planimetria del raggio ed elenco completo"
        >
          <i className="ph-bold ph-printer text-sm"></i>
          <span>Stampa / PDF</span>
        </button>

        <button
          type="button"
          onClick={() => exportProximityCsv(addressPoint, matches, selectedYear)}
          className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white hover:bg-surface-hover text-ink text-[11px] font-extrabold border border-ink/12 transition-all shadow-xs"
          title="Scarica l'elenco degli impianti nel raggio in formato CSV"
        >
          <i className="ph-bold ph-file-csv text-teal text-sm"></i>
          <span>Esporta CSV</span>
        </button>
      </div>

      {/* KPI & Quadranti */}
      <div className="p-3 space-y-2.5 border-b border-ink/8 bg-surface-subtle/60">
        <div className="grid grid-cols-4 gap-1.5 text-center">
          <div className="p-1.5 rounded-xl bg-white border border-ink/8">
            <div className="text-[9px] font-extrabold uppercase text-ink-muted">Totali</div>
            <div className="text-sm font-black text-indigo-700">{summary.total}</div>
          </div>
          <div className="p-1.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
            <div className="text-[9px] font-extrabold uppercase text-emerald-800">Esistenti</div>
            <div className="text-sm font-black text-emerald-700">{summary.esistentiAttivi}</div>
          </div>
          <div className="p-1.5 rounded-xl bg-amber-50/80 border border-amber-200">
            <div className="text-[9px] font-extrabold uppercase text-amber-800">In corso</div>
            <div className="text-sm font-black text-amber-700">{summary.inRealizzazione}</div>
          </div>
          <div className="p-1.5 rounded-xl bg-red-50/70 border border-red-200">
            <div className="text-[9px] font-extrabold uppercase text-red-800">Proposte</div>
            <div className="text-sm font-black text-red-700">
              {summary.proposteAree + summary.sitiPuntuali}
            </div>
          </div>
        </div>

        {/* Toggle inclusione impianti esistenti censiti */}
        <label className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white border border-ink/10 cursor-pointer select-none">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-2.5 w-2.5 rounded-[2px] rotate-45 bg-emerald-700 shrink-0"></span>
            <span className="text-[10.5px] font-bold text-ink truncate">
              Includi impianti esistenti/in corso (bozza 2027)
            </span>
          </div>
          <input
            type="checkbox"
            checked={includeExisting}
            onChange={onToggleIncludeExisting}
            className="rounded text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer shrink-0"
          />
        </label>

        {/* Filtro per Direzione Geografica (N, E, S, O) */}
        <div className="flex items-center justify-between gap-1">
          <span className="text-[9.5px] font-extrabold uppercase text-ink-muted shrink-0">
            Direzioni:
          </span>
          <div className="flex items-center gap-1">
            {(['TUTTI', 'N', 'E', 'S', 'O'] as const).map(q => {
              const count = q === 'TUTTI' ? summary.total : summary.byQuadrant[q];
              const isSelected = quadrantFilter === q;
              const label =
                q === 'TUTTI'
                  ? `Tutte (${count})`
                  : `${q} (${count})`;
              return (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuadrantFilter(q)}
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold transition-all ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white hover:bg-indigo-50 text-ink border border-ink/10'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Elenco Risultati ordinati per distanza */}
      <div
        className={`overflow-y-auto custom-scrollbar divide-y divide-ink/6 ${
          compact ? 'max-h-56' : 'max-h-72'
        }`}
      >
        {visibleMatches.length === 0 ? (
          <div className="p-4 text-center text-xs text-ink-muted">
            <i className="ph-bold ph-check-circle text-teal text-xl block mb-1"></i>
            Nessun impianto o proposta individuata
            {quadrantFilter !== 'TUTTI' ? ` nel quadrante ${quadrantFilter}` : ''} entro{' '}
            <strong>{addressPoint.radiusMeters} m</strong>.
          </div>
        ) : (
          visibleMatches.map((m, idx) => {
            const code = APP_CONFIG.formatProposalCode(m.id_pubblico);
            const isExisting = m.kind === 'esistente';
            const statoLower = m.statoLabel.toLowerCase();
            const dotColor = isExisting
              ? statoLower.includes('dismesso')
                ? '#64748B'
                : statoLower.includes('corso') || statoLower.includes('non realizzato')
                ? '#D97706'
                : '#0F766E'
              : APP_CONFIG.tipiIntervento[m.item?.tipo_intervento || 'nuovo_impianto']?.color ||
                '#EF4444';

            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleRowClick(m)}
                className="w-full text-left px-3 py-2 hover:bg-indigo-50/60 transition-colors flex items-start gap-2.5 group"
              >
                {/* Numero progressivo + pallino/rombo */}
                <div className="flex flex-col items-center pt-0.5 shrink-0">
                  <span
                    className={`w-5 h-5 text-[9.5px] font-black text-white flex items-center justify-center shadow-xs ${
                      isExisting ? 'rounded-[4px] rotate-45' : 'rounded-full'
                    }`}
                    style={{ backgroundColor: dotColor }}
                  >
                    <span className={isExisting ? '-rotate-45' : ''}>{idx + 1}</span>
                  </span>
                </div>

                {/* Dettagli */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-xs font-black text-ink group-hover:text-indigo-700 transition-colors">
                        {code}
                      </span>
                      <span
                        className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold truncate ${
                          isExisting
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {isExisting ? 'Esistente' : m.item?.tipo === 'sito_puntuale' ? 'Istanza' : 'Area ricerca'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-[11px] font-black text-indigo-700">
                        {m.distanceMeters} m
                      </span>
                      <span
                        className="px-1.5 py-0.2 rounded bg-teal-surface text-teal-dark text-[9.5px] font-black"
                        title={`Direzione: ${m.cardinalLabel} (${m.bearingDegrees}°)`}
                      >
                        {m.cardinal}
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] font-semibold text-ink truncate mt-0.5" title={m.localita}>
                    {m.localita}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-[10px] text-ink-muted">
                    <span>{m.statoLabel}</span>
                    {m.tecnologia && (
                      <span className="font-bold text-ink">· {m.tecnologia}</span>
                    )}
                    <span>· {m.annoLabel}</span>
                  </div>

                  {m.intersectsOnly && (
                    <div className="mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-orange-50 border border-orange-200 text-[9.5px] font-bold text-orange-800">
                      <i className="ph-bold ph-intersect text-xs"></i>
                      <span>Centroide oltre {addressPoint.radiusMeters} m, area 150 m interseca il raggio</span>
                    </div>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Nota trasparenza */}
      <div className="px-3 py-2 bg-surface-subtle border-t border-ink/8">
        <p className="text-[9.5px] text-ink-muted leading-snug">
          <strong>Nota trasparenza:</strong> i nomi dei gestori sono omessi sul WebGIS pubblico per riservatezza commerciale (Del. C.C. 131/2023). Il layer esistenti integra i primi 2 piani gestori 2027 acquisiti.
        </p>
      </div>
    </div>
  );
};
