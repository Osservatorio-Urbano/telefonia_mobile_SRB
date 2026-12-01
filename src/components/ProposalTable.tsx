import React, { useEffect, useState } from 'react';
import { SRBItem, ProgramYear } from '../types';
import { APP_CONFIG } from '../config';

interface ProposalTableProps {
  items: SRBItem[];
  selectedItem: SRBItem | null;
  onSelectItem: (item: SRBItem) => void;
  selectedYear?: ProgramYear;
  compact?: boolean;
}

export const ProposalTable: React.FC<ProposalTableProps> = ({
  items,
  selectedItem,
  onSelectItem,
  selectedYear = APP_CONFIG.year,
  compact = false
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;

  useEffect(() => {
    setCurrentPage(1);
  }, [items.length, selectedYear]);

  const fileSuffix = selectedYear === 2027 ? '2027_bozza' : String(selectedYear);

  const totalPages = Math.ceil(items.length / pageSize) || 1;
  const paginatedItems = items.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Sanitized CSV Export
  const handleExportCsv = () => {
    const headers = [
      'Codice',
      'Anno',
      'Ambito',
      'Tipo_Intervento',
      'Persistenza_Piano',
      'Tipologia_Geometria',
      'Stato',
      'Localita',
      'Raggio_m',
      'Fonte',
      'Precisione_Localizzazione',
      'Longitudine',
      'Latitudine'
    ];

    const rows = items.map(i => {
      const intervento = APP_CONFIG.tipiIntervento[i.tipo_intervento]?.label || i.tipo_intervento;
      const persistenza = i.persistenza === 'nuova_area' ? 'Nuova proposta (NO)' : 'Già nel piano precedente (SI)';
      return [
        APP_CONFIG.formatProposalCode(i.id_pubblico),
        i.anno,
        i.ambito,
        `"${intervento}"`,
        `"${persistenza}"`,
        i.tipo === 'sito_puntuale' ? 'Sito Puntuale' : 'Area di Ricerca (Buffer 150m)',
        i.stato,
        `"${i.localita.replace(/"/g, '""')}"`,
        i.raggio_m || '',
        `"${i.fonte.replace(/"/g, '""')}"`,
        `"${i.precisione.replace(/"/g, '""')}"`,
        i.coordinates[0],
        i.coordinates[1]
      ];
    });

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `reggio_emilia_srb_programma_${fileSuffix}_sanitizzato.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Sanitized GeoJSON Export
  const handleExportGeoJson = () => {
    const geojson = {
      type: "FeatureCollection",
      features: items.map(i => ({
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: i.coordinates
        },
        properties: {
          id_pubblico: APP_CONFIG.formatProposalCode(i.id_pubblico),
          anno: i.anno,
          ambito: i.ambito,
          tipo_intervento: i.tipo_intervento,
          tipo_intervento_label: APP_CONFIG.tipiIntervento[i.tipo_intervento]?.label || i.tipo_intervento,
          persistenza: i.persistenza,
          persistenza_label: i.persistenza === 'nuova_area' ? 'Nuova proposta (NO)' : 'Già nel piano precedente (SI)',
          tipo: i.tipo,
          stato: i.stato,
          localita: i.localita,
          raggio_m: i.raggio_m,
          fonte: i.fonte,
          precisione: i.precisione,
          procedimento: i.procedimento || null
        }
      }))
    };

    const blob = new Blob([JSON.stringify(geojson, null, 2)], { type: 'application/geo+json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `reggio_emilia_srb_${fileSuffix}_sanitizzato.geojson`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-ink/8 shadow-card overflow-hidden">
      {/* Table Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-surface-subtle border-b border-ink/8">
        <div className="flex items-center gap-2">
          <span className="font-black text-xs text-ink uppercase tracking-tight">
            Elenco Istituzionale Proposte
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10.5px] font-extrabold bg-teal-surface text-teal border border-teal/20">
            {items.length} record
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-surface-hover text-ink text-xs font-bold border border-ink/10 transition-all shadow-xs"
            title="Esporta tabella in formato CSV sanitizzato"
          >
            <i className="ph-bold ph-file-csv text-teal text-sm"></i>
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          <button
            onClick={handleExportGeoJson}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-surface-hover text-ink text-xs font-bold border border-ink/10 transition-all shadow-xs"
            title="Esporta geometrie in GeoJSON pubblico sanitizzato"
          >
            <i className="ph-bold ph-globe text-teal text-sm"></i>
            <span className="hidden sm:inline">Export GeoJSON</span>
          </button>
        </div>
      </div>

      {/* Table Body (Scrollable) */}
      <div className="flex-1 overflow-auto custom-scrollbar">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="sticky top-0 bg-surface-subtle text-ink-muted text-[10px] uppercase font-extrabold tracking-wider border-b border-ink/8 z-10">
            <tr>
              <th className="py-2.5 px-3">Codice</th>
              <th className="py-2.5 px-2">Ambito</th>
              <th className="py-2.5 px-3">Intervento</th>
              <th className="py-2.5 px-3">Persistenza</th>
              {!compact && <th className="py-2.5 px-3">Tipologia</th>}
              <th className="py-2.5 px-3">Località</th>
              {!compact && <th className="py-2.5 px-3">Stato</th>}
              {!compact && <th className="py-2.5 px-3">Precisione</th>}
              <th className="py-2.5 px-3 text-right">Azioni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5 font-medium text-ink">
            {paginatedItems.map(item => {
              const isSelected = selectedItem?.id_pubblico === item.id_pubblico;
              const isNuova = item.persistenza === 'nuova_area';
              const isSitoPuntuale = item.tipo === 'sito_puntuale';

              const formattedCode = APP_CONFIG.formatProposalCode(item.id_pubblico);
              const intervento = APP_CONFIG.tipiIntervento[item.tipo_intervento] || APP_CONFIG.tipiIntervento.nuovo_impianto;

              return (
                <tr
                  key={item.id_pubblico}
                  onClick={() => onSelectItem(item)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-teal-surface/80 border-l-4 border-l-teal font-semibold'
                      : 'hover:bg-surface-hover'
                  }`}
                >
                  {/* Codice formattato (es. RE-26-001) */}
                  <td className="py-2 px-3 whitespace-nowrap">
                    <span className="font-extrabold text-ink tracking-tight">
                      {formattedCode}
                    </span>
                  </td>

                  {/* Ambito */}
                  <td className="py-2 px-2 whitespace-nowrap">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-surface-subtle border border-ink/10 text-ink">
                      {item.ambito}
                    </span>
                  </td>

                  {/* Tipo di Intervento con colore corrispondente */}
                  <td className="py-2 px-3 whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${intervento.bgBadge}`}>
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: intervento.color }}></span>
                      <span>{intervento.label}</span>
                    </span>
                  </td>

                  {/* Persistenza (Forma Cerchio / Triangolo) */}
                  <td className="py-2 px-3 whitespace-nowrap">
                    {isNuova ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-pink-50 text-pink-700 border border-pink-200">
                        <span>●</span>
                        <span>Nuova (NO)</span>
                      </span>
                    ) : isSitoPuntuale ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200">
                        <span>📍</span>
                        <span>Istanza</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        <span>▲</span>
                        <span>Già nel piano (SI)</span>
                      </span>
                    )}
                  </td>

                  {/* Tipologia Geometria (solo vista estesa) */}
                  {!compact && (
                    <td className="py-2 px-3 whitespace-nowrap">
                      {isSitoPuntuale ? (
                        <span className="inline-flex items-center gap-1 text-sky-700 font-bold">
                          <i className="ph-fill ph-map-pin text-sky-500"></i>
                          Sito Puntuale
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-ink font-semibold">
                          <i className="ph-bold ph-circle-dashed text-teal"></i>
                          Area Ricerca (150 m)
                        </span>
                      )}
                    </td>
                  )}

                  {/* Località */}
                  <td className={`py-2 px-3 truncate text-[11.5px] ${compact ? 'max-w-[140px]' : 'max-w-xs'}`} title={item.localita}>
                    {item.localita}
                  </td>

                  {/* Stato (solo vista estesa) */}
                  {!compact && (
                    <td className="py-2 px-3 whitespace-nowrap text-[11px] text-ink-muted">
                      {item.stato === 'istanza' ? (
                        <span className="text-sky-700 font-semibold">Oggetto di istanza</span>
                      ) : (
                        'In programmazione'
                      )}
                    </td>
                  )}

                  {/* Precisione (solo vista estesa) */}
                  {!compact && (
                    <td className="py-2 px-3 whitespace-nowrap text-[10.5px] text-ink-muted">
                      {item.precisione}
                    </td>
                  )}

                  {/* Azione Centra */}
                  <td className="py-2 px-3 text-right whitespace-nowrap">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectItem(item);
                      }}
                      className="px-2 py-1 rounded-md bg-teal-surface hover:bg-teal text-teal hover:text-white font-bold text-[10.5px] transition-all"
                      title="Centra questo elemento sulla mappa"
                    >
                      <i className="ph-bold ph-crosshair mr-1"></i>
                      Centra
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Table Pagination */}
      <div className="flex items-center justify-between px-4 py-2 bg-surface-subtle border-t border-ink/8 text-xs">
        <span className="text-ink-muted text-[11px]">
          Pagina <strong className="text-ink">{currentPage}</strong> di <strong className="text-ink">{totalPages}</strong>
        </span>

        <div className="flex items-center gap-1">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            className="px-2.5 py-1 rounded-md bg-white border border-ink/10 text-ink font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface-hover transition-colors shadow-xs"
          >
            Precedente
          </button>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            className="px-2.5 py-1 rounded-md bg-white border border-ink/10 text-ink font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface-hover transition-colors shadow-xs"
          >
            Successiva
          </button>
        </div>
      </div>
    </div>
  );
};
