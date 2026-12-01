import React, { useState } from 'react';
import { KPIStats, ProgramYear } from '../types';

interface CompareProgramsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentYear: ProgramYear;
  kpisByYear: Record<ProgramYear, KPIStats>;
  onSwitchToYear: (year: ProgramYear) => void;
}

export const CompareProgramsModal: React.FC<CompareProgramsModalProps> = ({
  isOpen,
  onClose,
  currentYear,
  kpisByYear,
  onSwitchToYear
}) => {
  const [baseYear, setBaseYear] = useState<number>(currentYear === 2027 ? 2026 : 2025);
  const [targetYear, setTargetYear] = useState<number>(currentYear === 2027 ? 2027 : 2026);

  if (!isOpen) return null;

  const kpi26 = kpisByYear[2026];
  const kpi27 = kpisByYear[2027];
  const isComparing2027 = targetYear === 2027;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-3xl shadow-float border border-ink/10 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-ink/8 bg-surface-subtle">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-teal-surface text-teal flex items-center justify-center">
              <i className="ph-bold ph-git-diff text-lg"></i>
            </div>
            <div>
              <h2 className="text-base font-black text-ink">
                Confronto Multiannuale dei Programmi SRB
              </h2>
              <p className="text-xs text-ink-muted">
                Analisi comparata tra Programma 2025, Programma 2026 e Bozza 2027 (2 gestori acquisiti)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-full bg-white border border-ink/10 text-ink-muted hover:text-ink flex items-center justify-center transition-colors"
          >
            <i className="ph-bold ph-x text-sm"></i>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Selettore Anni di Confronto */}
          <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-surface-subtle border border-ink/8">
            <div>
              <label className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted block mb-1">
                Anno di Riferimento (Base)
              </label>
              <select
                value={baseYear}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setBaseYear(v);
                  if (v === 2026) setTargetYear(2027);
                }}
                className="w-full px-3 py-2 rounded-xl bg-white border border-ink/10 text-xs font-bold text-ink focus:outline-none focus:ring-2 focus:ring-teal/30"
              >
                <option value={2025}>Programma Annuale 2025 (42 aree aggregate)</option>
                <option value={2026}>Programma Annuale 2026 ({kpi26.totaleAree} aree + {kpi26.sitiPuntuali} istanze)</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted block mb-1">
                Anno di Confronto (Target)
              </label>
              <select
                value={targetYear}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setTargetYear(v);
                  if (v === 2027 && baseYear === 2025) setBaseYear(2026);
                }}
                className="w-full px-3 py-2 rounded-xl bg-white border border-ink/10 text-xs font-bold text-ink focus:outline-none focus:ring-2 focus:ring-teal/30"
              >
                <option value={2026}>Programma Annuale 2026 (Ufficiale)</option>
                <option value={2027}>Programma Annuale 2027 (Bozza · 2 gestori acquisiti)</option>
                <option value={2028} disabled>Programma Annuale 2028 (Futuro)</option>
              </select>
            </div>
          </div>

          {/* Vista 2026 -> 2027 (Bozza Preliminare) */}
          {isComparing2027 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-wider text-amber-800">
                  Avanzamento Bozza Programma 2027 (2 gestori acquisiti)
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase bg-amber-50 text-amber-800 border border-amber-200">
                  Parziale · In attesa integrazioni
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-xl bg-teal-soft/70 border border-teal/20">
                  <div className="text-xl font-black text-teal">{kpi27.totaleAree}</div>
                  <div className="text-[10.5px] font-bold text-ink">Proposte 2027</div>
                  <div className="text-[9.5px] text-ink-muted mt-0.5">vs {kpi26.totaleAree} nel 2026 (tutti i gestori)</div>
                </div>

                <div className="p-3 rounded-xl bg-pink-50 border border-srb-fuchsia/20">
                  <div className="text-xl font-black text-srb-fuchsia">+{kpi27.nuoveAree}</div>
                  <div className="text-[10.5px] font-bold text-ink">Novità 2027</div>
                  <div className="text-[9.5px] text-ink-muted mt-0.5">Non nel piano precedente</div>
                </div>

                <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
                  <div className="text-xl font-black text-purple-700">{kpi27.delocalizzazioneCount}</div>
                  <div className="text-[10.5px] font-bold text-ink">Delocalizzazioni</div>
                  <div className="text-[9.5px] text-ink-muted mt-0.5">{kpi27.nuovoImpiantoCount} nuovi impianti</div>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-xl font-black text-emerald-700">{kpi27.impiantiEsistenti}</div>
                  <div className="text-[10.5px] font-bold text-ink">Impianti Censiti</div>
                  <div className="text-[9.5px] text-ink-muted mt-0.5">Esistenti / in corso</div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 space-y-1">
                <strong className="text-amber-900 block">Stato di Acquisizione e Bonifica 2027:</strong>
                <p className="leading-relaxed">
                  I dati 2027 integrano al momento i primi <strong>2 piani gestori acquisiti</strong> (bonificati nelle coordinate EPSG:25832/WGS84 e 100% anonimizzati). Il confronto volumetrico con il 2026 ({kpi26.totaleAree} aree) sarà completo solo dopo l'acquisizione dei restanti piani gestori attesi.
                </p>
              </div>
            </div>
          ) : (
            /* Quadro Variazioni 2025 -> 2026 Documentato */
            <div className="space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-ink-muted">
                Riepilogo Variazioni Accertate (2025 &rarr; 2026)
              </h3>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-pink-50 border border-srb-fuchsia/20">
                  <div className="text-xl font-black text-srb-fuchsia">+{kpi26.nuoveAree}</div>
                  <div className="text-[10.5px] font-bold text-ink">Nuove Aree</div>
                  <div className="text-[9.5px] text-ink-muted mt-0.5">Non previste nel 2025</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-ink/10">
                  <div className="text-xl font-black text-slate-800">{kpi26.giaPresenti}</div>
                  <div className="text-[10.5px] font-bold text-ink">Aree Persistenti</div>
                  <div className="text-[9.5px] text-ink-muted mt-0.5">Confermate dal 2025</div>
                </div>

                <div className="p-3 rounded-xl bg-sky-50 border border-sky-200">
                  <div className="text-xl font-black text-sky-700">{kpi26.sitiPuntuali}</div>
                  <div className="text-[10.5px] font-bold text-ink">Siti Puntuali</div>
                  <div className="text-[9.5px] text-ink-muted mt-0.5">Istanze avviate nel 2025</div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-teal-soft/70 border border-teal/20 text-xs text-ink-muted space-y-1">
                <strong className="text-teal-dark block">Nota Metodologica sul Disaccorpamento (Pag. 5 del Programma):</strong>
                <p>
                  Nel 2025 erano state individuate 42 aree di ricerca perché le posizioni sovrapponibili di diversi gestori erano state accorpate. Nel 2026 il Comune ha scelto di evidenziare in modo distinto ogni singola area, portando il totale analitico a 89 aree persistenti + 8 novità.
                </p>
              </div>
            </div>
          )}

          {/* Architettura Multi-anno */}
          <div className="border-t border-ink/8 pt-3 text-[11px] text-ink-muted leading-relaxed">
            <strong className="text-ink">Pipeline Modulare 2027+:</strong> lo script di bonifica e anonimizzazione permette di rigenerare automaticamente i file <code>aree_ricerca_2027_bozza.geojson</code> e <code>impianti_esistenti_2027_bozza.geojson</code> all'arrivo di ogni nuovo piano gestore.
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 bg-surface-subtle border-t border-ink/8">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onSwitchToYear(2026)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                currentYear === 2026
                  ? 'bg-teal text-white border-teal'
                  : 'bg-white text-ink border-ink/10 hover:bg-surface-hover'
              }`}
            >
              Apri Vista 2026
            </button>
            <button
              onClick={() => onSwitchToYear(2027)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                currentYear === 2027
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
              }`}
            >
              Apri Vista 2027 (Bozza)
            </button>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-ink text-white text-xs font-bold hover:bg-slate-800 transition-colors"
          >
            Chiudi
          </button>
        </div>
      </div>
    </div>
  );
};
