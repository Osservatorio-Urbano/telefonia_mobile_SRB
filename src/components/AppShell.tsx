import React, { useEffect, useState, useMemo } from 'react';
import { ActivePage, FilterState, LayerVisibility, SRBItem, KPIStats } from '../types';
import { APP_CONFIG } from '../config';
import { loadSRBData, LoadedData } from '../data/dataLoader';
import { TopNavigation } from './TopNavigation';
import { PlanOverviewPage } from './PlanOverviewPage';
import { TerritorialAnalysisPage } from './TerritorialAnalysisPage';
import { InformationPage } from './InformationPage';
import { CompareProgramsModal } from './CompareProgramsModal';

export const AppShell: React.FC = () => {
  const [data, setData] = useState<LoadedData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // App Navigation
  const [activePage, setActivePage] = useState<ActivePage>('piano');
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);

  // Layer Visibility
  const [layers, setLayers] = useState<LayerVisibility>(APP_CONFIG.defaultLayers);

  // Filter State
  const [filters, setFilters] = useState<FilterState>({
    ambito: 'TUTTI',
    stato: 'TUTTI',
    tipo: 'TUTTI',
    tipoIntervento: 'TUTTI',
    searchQuery: ''
  });

  // Selected Proposal
  const [selectedItem, setSelectedItem] = useState<SRBItem | null>(null);

  // Load Data on Mount
  useEffect(() => {
    loadSRBData()
      .then(loaded => {
        setData(loaded);
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Errore nel caricamento dei dati SRB:', err);
        setLoadError('Impossibile caricare il dataset geografico del Programma SRB.');
        setIsLoading(false);
      });
  }, []);

  // Filtered items based on filter state
  const filteredItems = useMemo(() => {
    if (!data) return [];

    return data.items.filter(item => {
      // 1. Ambito Filter
      if (filters.ambito !== 'TUTTI') {
        const itemAmb = item.ambito;
        if (filters.ambito === 'CENTRO STORICO') {
          if (itemAmb !== 'CENTRO STORICO' && itemAmb !== 'CS') return false;
        } else {
          if (itemAmb !== filters.ambito) return false;
        }
      }

      // 2. Tipo Filter
      if (filters.tipo !== 'TUTTI' && item.tipo !== filters.tipo) {
        return false;
      }

      // 3. Tipo Intervento Filter (Nuovo Impianto, Potenziamento, Co-siting, Delocalizzazione)
      if (filters.tipoIntervento !== 'TUTTI' && item.tipo_intervento !== filters.tipoIntervento) {
        return false;
      }

      // 4. Stato / Persistenza Filter
      if (filters.stato !== 'TUTTI') {
        if (filters.stato === 'nuova_area' && item.persistenza !== 'nuova_area') return false;
        if (filters.stato === 'gia_presente' && item.persistenza !== 'gia_presente') return false;
        if (filters.stato === 'istanza' && item.stato !== 'istanza') return false;
      }

      // 5. Search Query Filter (Codice e Località)
      if (filters.searchQuery.trim() !== '') {
        const q = filters.searchQuery.toLowerCase().trim();
        const matchesCode = item.id_pubblico.toLowerCase().includes(q) || APP_CONFIG.formatProposalCode(item.id_pubblico).toLowerCase().includes(q);
        const matchesLoc = item.localita.toLowerCase().includes(q);
        const matchesAmb = item.ambito.toLowerCase().includes(q);
        if (!matchesCode && !matchesLoc && !matchesAmb) return false;
      }

      return true;
    });
  }, [data, filters]);

  // Filtered KPIs
  const filteredKpis = useMemo<KPIStats>(() => {
    const totaleAree = filteredItems.filter(i => i.tipo === 'area_ricerca').length;
    const nuoveAree = filteredItems.filter(i => i.persistenza === 'nuova_area').length;
    const giaPresenti = filteredItems.filter(i => i.persistenza === 'gia_presente').length;
    const sitiPuntuali = filteredItems.filter(i => i.tipo === 'sito_puntuale').length;
    const ambitiSet = new Set(filteredItems.map(i => i.ambito));
    const ambitiInteressati = ambitiSet.size;

    const nuovoImpiantoCount = filteredItems.filter(i => i.tipo_intervento === 'nuovo_impianto').length;
    const potenziamentoCount = filteredItems.filter(i => i.tipo_intervento === 'potenziamento').length;
    const coSitingCount = filteredItems.filter(i => i.tipo_intervento === 'co_siting').length;
    const delocalizzazioneCount = filteredItems.filter(i => i.tipo_intervento === 'delocalizzazione').length;

    return {
      totaleAree,
      nuoveAree,
      giaPresenti,
      sitiPuntuali,
      ambitiInteressati,
      nuovoImpiantoCount,
      potenziamentoCount,
      coSitingCount,
      delocalizzazioneCount
    };
  }, [filteredItems]);

  const handleToggleLayer = (key: keyof LayerVisibility) => {
    setLayers(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleResetMap = () => {
    setSelectedItem(null);
    setFilters({
      ambito: 'TUTTI',
      stato: 'TUTTI',
      tipo: 'TUTTI',
      tipoIntervento: 'TUTTI',
      searchQuery: ''
    });
  };

  if (isLoading) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center bg-surface-subtle gap-3">
        <div className="h-10 w-10 border-4 border-teal border-t-transparent rounded-full animate-spin"></div>
        <div className="text-sm font-extrabold text-ink tracking-tight">
          Caricamento Programma Stazioni Radio Base 2026...
        </div>
        <div className="text-xs text-ink-muted">
          Comune di Reggio Emilia · WebGIS Istituzionale
        </div>
      </div>
    );
  }

  if (loadError || !data) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center">
        <div className="h-12 w-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-3">
          <i className="ph-bold ph-warning-circle text-2xl"></i>
        </div>
        <h2 className="text-lg font-black text-ink mb-1">Errore di Inizializzazione</h2>
        <p className="text-xs text-ink-muted max-w-md">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col overflow-hidden bg-surface-subtle text-ink font-sans">
      {/* Top Header Navigation */}
      <TopNavigation
        activePage={activePage}
        setActivePage={setActivePage}
        selectedYear={APP_CONFIG.year}
        onResetMap={handleResetMap}
        onOpenCompareModal={() => setIsCompareModalOpen(true)}
      />

      {/* Main Viewport */}
      <main className="flex-1 w-full h-[calc(100vh-56px)] overflow-hidden flex flex-col relative">
        {activePage === 'piano' && (
          <PlanOverviewPage
            items={data.items}
            filteredItems={filteredItems}
            selectedItem={selectedItem}
            onSelectItem={setSelectedItem}
            layers={layers}
            onToggleLayer={handleToggleLayer}
            ambitiGeo={data.ambitiGeo}
            confineGeo={data.confineGeo}
            bufferGeo={data.bufferGeo}
            ambitiList={data.ambitiList}
            kpis={data.kpis}
            activeAmbito={filters.ambito}
            onSelectAmbito={(amb) => setFilters(f => ({ ...f, ambito: amb }))}
            onNavigateToAnalysis={() => setActivePage('analisi')}
          />
        )}

        {activePage === 'analisi' && (
          <TerritorialAnalysisPage
            items={data.items}
            filteredItems={filteredItems}
            selectedItem={selectedItem}
            onSelectItem={setSelectedItem}
            filters={filters}
            onFilterChange={setFilters}
            layers={layers}
            onToggleLayer={handleToggleLayer}
            ambitiGeo={data.ambitiGeo}
            confineGeo={data.confineGeo}
            bufferGeo={data.bufferGeo}
            ambitiList={data.ambitiList}
            filteredKpis={filteredKpis}
          />
        )}

        {activePage === 'info' && (
          <InformationPage />
        )}
      </main>

      {/* Confronta Programmi Modal */}
      <CompareProgramsModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        currentYear={APP_CONFIG.year}
      />
    </div>
  );
};
