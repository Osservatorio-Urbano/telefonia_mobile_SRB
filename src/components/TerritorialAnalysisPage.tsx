import React, { useState } from 'react';
import {
  SRBItem,
  ImpiantoEsistenteItem,
  AmbitoItem,
  FilterState,
  LayerVisibility,
  KPIStats,
  ProgramYear,
  AddressSearchPoint,
  ProximityMatch,
} from '../types';
import { APP_CONFIG } from '../config';
import { MapView } from './MapView';
import { FiltersPanel } from './FiltersPanel';
import { ProposalTable } from './ProposalTable';
import { AddressSearchBar } from './AddressSearchBar';
import { ProximityReportPanel } from './ProximityReportPanel';
import { ProximitySummary } from '../utils/proximity';

interface TerritorialAnalysisPageProps {
  selectedYear: ProgramYear;
  items: SRBItem[];
  filteredItems: SRBItem[];
  impiantiEsistenti: ImpiantoEsistenteItem[];
  allImpiantiEsistenti: ImpiantoEsistenteItem[];
  selectedItem: SRBItem | null;
  onSelectItem: (item: SRBItem | null) => void;
  selectedExistingSite: ImpiantoEsistenteItem | null;
  onSelectExistingSite: (site: ImpiantoEsistenteItem | null) => void;
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  layers: LayerVisibility;
  onToggleLayer: (key: keyof LayerVisibility) => void;
  ambitiGeo: GeoJSON.FeatureCollection | null;
  confineGeo: GeoJSON.FeatureCollection | null;
  bufferGeo: GeoJSON.FeatureCollection | null;
  ambitiList: AmbitoItem[];
  filteredKpis: KPIStats;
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

type ViewLayout = 'split' | 'map' | 'table';

export const TerritorialAnalysisPage: React.FC<TerritorialAnalysisPageProps> = ({
  selectedYear,
  items,
  filteredItems,
  impiantiEsistenti,
  allImpiantiEsistenti,
  selectedItem,
  onSelectItem,
  selectedExistingSite,
  onSelectExistingSite,
  filters,
  onFilterChange,
  layers,
  onToggleLayer,
  ambitiGeo,
  confineGeo,
  bufferGeo,
  ambitiList,
  filteredKpis,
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
  const [layout, setLayout] = useState<ViewLayout>('split');

  const totalProposte = filteredKpis.totaleAree + filteredKpis.sitiPuntuali;
  const progInfo = APP_CONFIG.programs[selectedYear];

  return (
    <div className="flex-1 flex flex-col h-full w-full overflow-hidden p-3 md:p-4 gap-3 bg-surface-subtle">
      {/* Top Bar: Title, KPI Pills, and View Layout Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-3 py-2 rounded-2xl bg-white border border-ink/8 shadow-card shrink-0">
        {/* Title & Context */}
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-xl bg-teal-surface text-teal flex items-center justify-center font-bold shrink-0">
            <i className="ph-bold ph-chart-bar text-base"></i>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-xs md:text-sm font-black text-ink uppercase tracking-tight">
                ANALISI TERRITORIALE
              </span>
              <span className="px-2 py-0.2 rounded-full text-[9.5px] font-black uppercase bg-teal-surface text-teal border border-teal/20">
                {totalProposte} Risultati
              </span>
              {progInfo.isDraft && (
                <span className="px-2 py-0.2 rounded-full text-[9.5px] font-black uppercase bg-amber-50 text-amber-800 border border-amber-200">
                  Bozza 2027
                </span>
              )}
            </div>
            <span className="text-[10px] text-ink-muted font-medium hidden sm:block">
              {progInfo.isDraft
                ? 'Cartografia preliminare e archivio interrogabile · Programma SRB 2027 (2 gestori acquisiti)'
                : `Cartografia interattiva e archivio interrogabile del Programma SRB ${selectedYear}`}
            </span>
          </div>
        </div>

        {/* Thematic KPI Pills Bar */}
        <div className="hidden xl:flex items-center gap-1.5">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-surface-subtle border border-ink/8 text-xs font-semibold">
            <span className="text-ink-muted text-[10.5px]">Totale:</span>
            <span className="font-extrabold text-ink">{totalProposte}</span>
          </div>

          <div className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-red-50/70 border border-red-200 text-xs font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500 border border-white"></span>
            <span className="text-red-700 text-[10.5px]">Nuovo impianto:</span>
            <span className="font-extrabold text-red-700">{filteredKpis.nuovoImpiantoCount}</span>
          </div>

          <div className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-orange-50/70 border border-orange-200 text-xs font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-500 border border-white"></span>
            <span className="text-orange-800 text-[10.5px]">Potenziamento:</span>
            <span className="font-extrabold text-orange-800">{filteredKpis.potenziamentoCount}</span>
          </div>

          <div className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-blue-50/70 border border-blue-200 text-xs font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-600 border border-white"></span>
            <span className="text-blue-800 text-[10.5px]">Co-siting:</span>
            <span className="font-extrabold text-blue-800">{filteredKpis.coSitingCount}</span>
          </div>

          <div className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-purple-50/70 border border-purple-200 text-xs font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-purple-600 border border-white"></span>
            <span className="text-purple-800 text-[10.5px]">Delocalizzazione:</span>
            <span className="font-extrabold text-purple-800">{filteredKpis.delocalizzazioneCount}</span>
          </div>

          <div className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-pink-50/70 border border-srb-fuchsia/20 text-xs font-semibold">
            <span className="text-[10px] font-black text-srb-fuchsia">●</span>
            <span className="text-srb-fuchsia text-[10.5px]">Nuove (NO):</span>
            <span className="font-extrabold text-srb-fuchsia">{filteredKpis.nuoveAree}</span>
          </div>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center p-0.5 rounded-xl bg-surface-subtle border border-ink/8">
          <button
            onClick={() => setLayout('split')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              layout === 'split'
                ? 'bg-white text-teal shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
            title="Vista integrata: Mappa protagonista + Tabella e Filtri"
          >
            <i className="ph-bold ph-columns text-sm"></i>
            <span className="hidden sm:inline">Mappa + Tabella</span>
          </button>

          <button
            onClick={() => setLayout('map')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              layout === 'map'
                ? 'bg-white text-teal shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
            title="Vista estesa a tutto schermo per la cartografia"
          >
            <i className="ph-bold ph-map-trifold text-sm"></i>
            <span className="hidden sm:inline">Solo Mappa</span>
          </button>

          <button
            onClick={() => setLayout('table')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              layout === 'table'
                ? 'bg-white text-teal shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
            title="Vista estesa a tutta larghezza per l'elenco tabellare e l'export"
          >
            <i className="ph-bold ph-table text-sm"></i>
            <span className="hidden sm:inline">Solo Tabella</span>
          </button>
        </div>
      </div>

      {/* Main Content Area based on Layout */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {/* LAYOUT 1: SPLIT VIEW */}
        {layout === 'split' && (
          <div className="h-full w-full flex flex-col lg:flex-row gap-3 min-h-0 overflow-hidden">
            {/* Left: Prominent Map (58% width) */}
            <div className="w-full lg:w-[58%] h-[48%] lg:h-full rounded-2xl overflow-hidden border border-ink/8 shadow-card relative flex flex-col shrink-0">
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
                activeAmbito={filters.ambito}
                onSelectAmbito={(amb) => onFilterChange({ ...filters, ambito: amb })}
                addressPoint={addressPoint}
                isPickingOnMap={isPickingOnMap}
                onMapPickPoint={onMapPickPoint}
                forceShowExistingSites={Boolean(addressPoint && includeExistingInProximity)}
                showQuickAmbitoBar={false}
                stats={filteredKpis}
                selectedYear={selectedYear}
                className="w-full h-full"
              />
            </div>

            {/* Right: Address Search, Filters & Synchronized Table (42% width) */}
            <div className="w-full lg:w-[42%] h-[52%] lg:h-full flex flex-col gap-2.5 min-h-0 overflow-y-auto custom-scrollbar pr-0.5">
              <AddressSearchBar
                addressPoint={addressPoint}
                defaultRadiusMeters={defaultRadiusMeters}
                onSelectAddress={onSelectAddress}
                onChangeRadius={onChangeRadius}
                isPickingOnMap={isPickingOnMap}
                onTogglePickOnMap={onTogglePickOnMap}
                items={items}
                impiantiEsistenti={allImpiantiEsistenti}
                compact={true}
              />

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
                  compact={true}
                />
              )}

              <FiltersPanel
                filters={filters}
                onFilterChange={onFilterChange}
                ambiti={ambitiList}
                totalResults={filteredItems.length}
                compact={true}
              />

              <div className="flex-1 min-h-[260px]">
                <ProposalTable
                  items={filteredItems}
                  selectedItem={selectedItem}
                  onSelectItem={onSelectItem}
                  selectedYear={selectedYear}
                  compact={true}
                />
              </div>
            </div>
          </div>
        )}

        {/* LAYOUT 2: FULL MAP VIEW */}
        {layout === 'map' && (
          <div className="h-full w-full rounded-2xl overflow-hidden border border-ink/8 shadow-card relative">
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
              activeAmbito={filters.ambito}
              onSelectAmbito={(amb) => onFilterChange({ ...filters, ambito: amb })}
              addressPoint={addressPoint}
              isPickingOnMap={isPickingOnMap}
              onMapPickPoint={onMapPickPoint}
              forceShowExistingSites={Boolean(addressPoint && includeExistingInProximity)}
              showQuickAmbitoBar={true}
              stats={filteredKpis}
              selectedYear={selectedYear}
              className="w-full h-full"
            />

            {/* Floating Address Search in Solo Mappa */}
            <div className="absolute top-14 left-3 sm:left-4 z-20 w-80 max-w-[calc(100%-24px)] max-h-[calc(100%-72px)] overflow-y-auto custom-scrollbar space-y-2 pr-0.5">
              <AddressSearchBar
                addressPoint={addressPoint}
                defaultRadiusMeters={defaultRadiusMeters}
                onSelectAddress={onSelectAddress}
                onChangeRadius={onChangeRadius}
                isPickingOnMap={isPickingOnMap}
                onTogglePickOnMap={onTogglePickOnMap}
                items={items}
                impiantiEsistenti={allImpiantiEsistenti}
                compact={true}
              />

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
                  compact={true}
                />
              )}
            </div>

            {selectedItem && (
              <div className="absolute bottom-16 right-4 max-w-sm p-3.5 rounded-2xl bg-white/95 backdrop-blur-md border border-ink/10 shadow-float z-20 animate-fadeIn">
                <div className="flex items-center justify-between pb-1 mb-1 border-b border-ink/8">
                  <span className="text-[10px] font-black uppercase text-teal">
                    Elemento Selezionato
                  </span>
                  <button
                    onClick={() => onSelectItem(null)}
                    className="text-ink-muted hover:text-ink text-xs p-1"
                  >
                    <i className="ph-bold ph-x"></i>
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-black text-ink">{APP_CONFIG.formatProposalCode(selectedItem.id_pubblico)}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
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
                      : 'Già presente'}
                  </span>
                </div>
                <div className="text-xs font-semibold text-ink mt-1">
                  {selectedItem.localita}
                </div>
                <div className="text-[10.5px] text-ink-muted mt-1">
                  Ambito: <strong>{selectedItem.ambito}</strong> · {selectedItem.precisione}
                </div>
              </div>
            )}
          </div>
        )}

        {/* LAYOUT 3: FULL TABLE VIEW */}
        {layout === 'table' && (
          <div className="h-full w-full flex flex-col gap-2.5 min-h-0">
            <FiltersPanel
              filters={filters}
              onFilterChange={onFilterChange}
              ambiti={ambitiList}
              totalResults={filteredItems.length}
              compact={true}
            />

            <div className="flex-1 min-h-0">
              <ProposalTable
                items={filteredItems}
                selectedItem={selectedItem}
                onSelectItem={(item) => {
                  onSelectItem(item);
                  setLayout('split');
                }}
                selectedYear={selectedYear}
                compact={false}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
