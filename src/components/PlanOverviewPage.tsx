import React from 'react';
import {
  SRBItem,
  ImpiantoEsistenteItem,
  AmbitoItem,
  LayerVisibility,
  KPIStats,
  ProgramYear,
  AddressSearchPoint,
  ProximityMatch,
} from '../types';
import { MapView } from './MapView';
import { KpiCards } from './KpiCards';
import { LegendPanel } from './LegendPanel';
import { AddressSearchBar } from './AddressSearchBar';
import { ProximityReportPanel } from './ProximityReportPanel';
import { ProximitySummary } from '../utils/proximity';
import { APP_CONFIG } from '../config';

interface PlanOverviewPageProps {
  selectedYear: ProgramYear;
  items: SRBItem[];
  filteredItems: SRBItem[];
  impiantiEsistenti: ImpiantoEsistenteItem[];
  allImpiantiEsistenti: ImpiantoEsistenteItem[];
  selectedItem: SRBItem | null;
  onSelectItem: (item: SRBItem | null) => void;
  selectedExistingSite: ImpiantoEsistenteItem | null;
  onSelectExistingSite: (site: ImpiantoEsistenteItem | null) => void;
  layers: LayerVisibility;
  onToggleLayer: (key: keyof LayerVisibility) => void;
  ambitiGeo: GeoJSON.FeatureCollection | null;
  confineGeo: GeoJSON.FeatureCollection | null;
  bufferGeo: GeoJSON.FeatureCollection | null;
  ambitiList: AmbitoItem[];
  kpis: KPIStats;
  activeAmbito: string;
  onSelectAmbito: (amb: string) => void;
  onNavigateToAnalysis: () => void;
  addressPoint: AddressSearchPoint | null;
  defaultRadiusMeters: number;
  onSelectAddress: (point: AddressSearchPoint | null) => void;
  onChangeRadius: (radiusMeters: number) => void;
  isPickingOnMap: boolean;
  onTogglePickOnMap: () => void;
  onMapPickPoint: (coords: [number, number]) => void;
  includeExistingInProximity: boolean;
  onToggleIncludeExisting: () => void;
  proximityMatches: ProximityMatch[];
  proximitySummary: ProximitySummary | null;
}

export const PlanOverviewPage: React.FC<PlanOverviewPageProps> = ({
  selectedYear,
  items,
  filteredItems,
  impiantiEsistenti,
  allImpiantiEsistenti,
  selectedItem,
  onSelectItem,
  selectedExistingSite,
  onSelectExistingSite,
  layers,
  onToggleLayer,
  ambitiGeo,
  confineGeo,
  bufferGeo,
  ambitiList: _ambitiList,
  kpis,
  activeAmbito,
  onSelectAmbito,
  onNavigateToAnalysis,
  addressPoint,
  defaultRadiusMeters,
  onSelectAddress,
  onChangeRadius,
  isPickingOnMap,
  onTogglePickOnMap,
  onMapPickPoint,
  includeExistingInProximity,
  onToggleIncludeExisting,
  proximityMatches,
  proximitySummary
}) => {
  const progInfo = APP_CONFIG.programs[selectedYear];

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-full w-full overflow-hidden relative">
      {/* 70% MAPPA (WebGIS Full-Featured) */}
      <div className="w-full lg:w-[70%] h-[55%] lg:h-full relative overflow-hidden order-1 lg:order-1">
        <MapView
          items={items}
          filteredItems={filteredItems}
          impiantiEsistenti={impiantiEsistenti}
          selectedItem={selectedItem}
          onSelectItem={onSelectItem}
          selectedExistingSite={selectedExistingSite}
          onSelectExistingSite={onSelectExistingSite}
          layers={layers}
          onToggleLayer={onToggleLayer}
          ambitiGeo={ambitiGeo}
          confineGeo={confineGeo}
          bufferGeo={bufferGeo}
          activeAmbito={activeAmbito}
          addressPoint={addressPoint}
          isPickingOnMap={isPickingOnMap}
          onMapPickPoint={onMapPickPoint}
          forceShowExistingSites={Boolean(addressPoint && includeExistingInProximity)}
          stats={kpis}
          selectedYear={selectedYear}
          className="w-full h-full"
        />

        {/* Floating Quick Ambito Bar across top of map */}
        <div className="absolute top-3 left-3 right-3 sm:left-4 sm:right-auto z-20 pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-1 p-1 bg-white/95 backdrop-blur-md rounded-full shadow-card border border-ink/8 overflow-x-auto scrollbar-none max-w-full">
            <span className="text-[10px] font-black uppercase text-ink-muted px-2 hidden sm:inline">
              Ambito:
            </span>
            {APP_CONFIG.ambitiList.map(amb => {
              const isSelected = activeAmbito === amb;
              return (
                <button
                  key={amb}
                  onClick={() => onSelectAmbito(amb)}
                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-teal text-white shadow-xs'
                      : 'text-ink hover:bg-surface-hover'
                  }`}
                >
                  {amb}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 30% PANNELLO INFORMATIVO (Tavola di Piano Digitale) */}
      <div className="w-full lg:w-[30%] h-[45%] lg:h-full overflow-y-auto custom-scrollbar p-3.5 md:p-4 bg-surface-subtle border-t lg:border-t-0 lg:border-l border-ink/8 flex flex-col gap-3.5 order-2 lg:order-2 shrink-0">

        {/* Tavola di Piano: Titolo & Sottotitolo Istituzionale */}
        <div className="p-3.5 rounded-2xl bg-white border border-ink/8 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <div className={`flex items-center gap-1.5 font-extrabold text-[11px] uppercase tracking-wider ${
              progInfo.isDraft ? 'text-amber-700' : 'text-teal'
            }`}>
              <i className={`ph-bold ${progInfo.isDraft ? 'ph-flask' : 'ph-buildings'} text-sm`}></i>
              <span>{progInfo.isDraft ? 'Tavola Preliminare (Bozza)' : 'Tavola di Piano Ufficiale'}</span>
            </div>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase border ${
              progInfo.isDraft
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-teal-surface text-teal border-teal/20'
            }`}>
              ANNO {selectedYear}
            </span>
          </div>

          <h1 className="mt-1.5 text-lg md:text-xl font-black text-ink tracking-tight leading-tight">
            REGGIO EMILIA
          </h1>
          <h2 className="text-xs md:text-sm font-extrabold text-teal uppercase tracking-tight">
            PROGRAMMA STAZIONI RADIO BASE
          </h2>
          <p className="text-[11px] text-ink-muted mt-1 leading-snug font-medium">
            {progInfo.isDraft
              ? 'Quadro preliminare delle proposte 2027 e degli impianti esistenti censiti dai primi 2 piani gestori acquisiti.'
              : 'Quadro territoriale delle aree di ricerca per la telefonia mobile e dei siti puntuali oggetto di istanza.'}
          </p>

          {progInfo.notice && (
            <div className="mt-2.5 p-2.5 rounded-xl bg-amber-50/90 border border-amber-200 text-[10px] text-amber-900 leading-snug flex items-start gap-2">
              <i className="ph-bold ph-warning-circle text-amber-600 text-sm shrink-0 mt-0.5"></i>
              <span>{progInfo.notice}</span>
            </div>
          )}
        </div>

        {/* Ricerca per Via / Indirizzo & Raggio (default 500 m) */}
        <AddressSearchBar
          addressPoint={addressPoint}
          defaultRadiusMeters={defaultRadiusMeters}
          onSelectAddress={onSelectAddress}
          onChangeRadius={onChangeRadius}
          isPickingOnMap={isPickingOnMap}
          onTogglePickOnMap={onTogglePickOnMap}
          items={items}
          impiantiEsistenti={allImpiantiEsistenti}
        />

        {/* Scheda Censimento Impianti nel Raggio */}
        {addressPoint && proximitySummary && (
          <ProximityReportPanel
            addressPoint={addressPoint}
            matches={proximityMatches}
            summary={proximitySummary}
            selectedYear={selectedYear}
            includeExisting={includeExistingInProximity}
            onToggleIncludeExisting={onToggleIncludeExisting}
            onSelectProposal={onSelectItem}
            onSelectExistingSite={onSelectExistingSite}
            onClearAddress={() => onSelectAddress(null)}
          />
        )}

        {/* KPI Sintetici Control Room */}
        <KpiCards stats={kpis} selectedYear={selectedYear} />

        {/* Elemento Selezionato Preview (se attivo) */}
        {selectedItem && (
          <div className="p-3 rounded-2xl bg-white border-2 border-teal shadow-card animate-fadeIn">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-black uppercase text-teal tracking-wider">
                Elemento Selezionato
              </span>
              <button
                onClick={() => onSelectItem(null)}
                className="text-ink-muted hover:text-ink text-xs p-1"
                title="Chiudi selezione"
              >
                <i className="ph-bold ph-x"></i>
              </button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base font-black text-ink">{APP_CONFIG.formatProposalCode(selectedItem.id_pubblico)}</span>
              <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-extrabold ${
                selectedItem.persistenza === 'nuova_area'
                  ? 'bg-pink-100 text-srb-fuchsia'
                  : selectedItem.tipo === 'sito_puntuale'
                  ? 'bg-sky-100 text-sky-700'
                  : 'bg-slate-100 text-slate-700'
              }`}>
                {selectedItem.persistenza === 'nuova_area'
                  ? `Nuova ${selectedItem.anno}`
                  : selectedItem.tipo === 'sito_puntuale'
                  ? 'Sito Puntuale'
                  : 'Già nel piano prec.'}
              </span>
            </div>
            <p className="text-xs font-semibold text-ink mt-1">
              {selectedItem.localita}
            </p>
            <div className="mt-2 text-[10.5px] text-ink-muted space-y-0.5">
              <div><strong>Ambito:</strong> {selectedItem.ambito}</div>
              <div><strong>Geometria:</strong> {selectedItem.raggio_m ? `Area di ricerca (R = ${selectedItem.raggio_m} m)` : 'Punto oggetto di istanza'}</div>
              <div><strong>Precisione:</strong> {selectedItem.precisione}</div>
            </div>
          </div>
        )}

        {/* Legenda & Layer Control */}
        <LegendPanel layers={layers} onToggleLayer={onToggleLayer} stats={kpis} selectedYear={selectedYear} />

        {/* Call to Action: Vai ad Analisi Territoriale */}
        <div className="p-3 rounded-2xl bg-gradient-to-br from-teal-soft to-white border border-teal/20 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-black text-ink">Vuoi analizzare i dati in dettaglio?</div>
            <div className="text-[10px] text-ink-muted">Usa filtri avanzati, ricerca testuale e tabella.</div>
          </div>
          <button
            onClick={onNavigateToAnalysis}
            className="px-3 py-1.5 rounded-xl bg-teal hover:bg-teal-dark text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1 shrink-0"
          >
            <span>Analisi</span>
            <i className="ph-bold ph-arrow-right text-xs"></i>
          </button>
        </div>

      </div>
    </div>
  );
};
