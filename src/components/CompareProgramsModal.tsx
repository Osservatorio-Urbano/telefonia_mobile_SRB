import React, { useState } from 'react';

interface CompareProgramsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentYear: number;
}

export const CompareProgramsModal: React.FC<CompareProgramsModalProps> = ({
  isOpen,
  onClose,
  currentYear
}) => {
  const [baseYear, setBaseYear] = useState<number>(2025);
  const [targetYear, setTargetYear] = useState<number>(2026);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm animate-fadeIn">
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
                Architettura evolutiva per l'analisi comparata delle variazioni territoriali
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
                onChange={(e) => setBaseYear(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-white border border-ink/10 text-xs font-bold text-ink focus:outline-none focus:ring-2 focus:ring-teal/30"
              >
                <option value={2025}>Programma Annuale 2025 (42 aree aggregate)</option>
                <option value={2026}>Programma Annuale 2026 (85/97 aree disaggregate)</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted block mb-1">
                Anno di Confronto (Target)
              </label>
              <select
                value={targetYear}
                onChange={(e) => setTargetYear(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-white border border-ink/10 text-xs font-bold text-ink focus:outline-none focus:ring-2 focus:ring-teal/30"
              >
                <option value={2026}>Programma Annuale 2026 (Attuale)</option>
                <option value={2027} disabled>Programma Annuale 2027 (Predisposto per caricamento)</option>
                <option value={2028} disabled>Programma Annuale 2028 (Futuro)</option>
              </select>
            </div>
          </div>

          {/* Quadro Variazioni 2025 -> 2026 Documentato */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-ink-muted">
              Riepilogo Variazioni Accertate (2025 &rarr; 2026)
            </h3>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-pink-50 border border-srb-fuchsia/20">
                <div className="text-xl font-black text-srb-fuchsia">+8</div>
                <div className="text-[10.5px] font-bold text-ink">Nuove Aree</div>
                <div className="text-[9.5px] text-ink-muted mt-0.5">Non previste nel 2025</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-ink/10">
                <div className="text-xl font-black text-slate-800">89</div>
                <div className="text-[10.5px] font-bold text-ink">Aree Persistenti</div>
                <div className="text-[9.5px] text-ink-muted mt-0.5">Confermate dal 2025</div>
              </div>

              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200">
                <div className="text-xl font-black text-sky-700">11</div>
                <div className="text-[10.5px] font-bold text-ink">Siti Puntuali</div>
                <div className="text-[9.5px] text-ink-muted mt-0.5">Istanze avviate nel 2025</div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-teal-soft/70 border border-teal/20 text-xs text-ink-muted space-y-1">
              <strong className="text-teal-dark block">Nota Metodologica sul Disaccorpamento (Pag. 5 del Programma):</strong>
              <p>
                Nel 2025 erano state individuate 42 aree di ricerca perché le posizioni sovrapponibili di diversi gestori erano state accorpate. Nel 2026 il Comune ha scelto di evidenziare in modo distinto ogni singola area, portando il totale analitico a 85/89 aree persistenti + 8 novità.
              </p>
            </div>
          </div>

          {/* Architettura Multi-anno */}
          <div className="border-t border-ink/8 pt-3 text-[11px] text-ink-muted leading-relaxed">
            <strong className="text-ink">Predisposizione Modulare:</strong> L'infrastruttura dati supporta il caricamento di file GeoJSON annuali progressivi (<code>aree_ricerca_2027.geojson</code>, ecc.) valorizzando il campo <code>anno</code> per abilitare l'analisi differenziale automatica e il monitoraggio temporale pluriennale.
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-surface-subtle border-t border-ink/8 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-teal hover:bg-teal-dark text-white text-xs font-bold transition-all shadow-xs"
          >
            Chiudi
          </button>
        </div>
      </div>
    </div>
  );
};
