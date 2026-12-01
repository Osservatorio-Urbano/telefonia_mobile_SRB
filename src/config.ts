import { BaseMapId, LayerVisibility, ProgramYear, TipoIntervento } from './types';

export const APP_CONFIG = {
  // Configurazione Generale
  year: 2026 as ProgramYear,
  programs: {
    2026: {
      year: 2026 as ProgramYear,
      label: 'Programma 2026',
      shortLabel: '2026',
      badge: 'Ufficiale',
      isDraft: false,
      subtitle: 'Programma Annuale delle Installazioni Fisse per la Telefonia Mobile 2026',
      notice: null as string | null,
    },
    2027: {
      year: 2027 as ProgramYear,
      label: 'Programma 2027 (Bozza)',
      shortLabel: '2027 Bozza',
      badge: 'Bozza · 2 gestori',
      isDraft: true,
      subtitle: 'Programma Annuale 2027 · Bozza preliminare da piani acquisiti (in attesa di integrazione)',
      notice: 'Dataset preliminare elaborato dai primi 2 piani gestori acquisiti con coordinate EPSG:25832/WGS84 bonificate. In attesa dei restanti piani per il consolidamento definitivo del Programma 2027.',
    },
  },
  bufferRadiusMeters: 150,
  bufferDiameterMeters: 300,
  municipality: "Reggio Emilia",
  title: "REGGIO EMILIA",
  subTitle: "PROGRAMMA STAZIONI RADIO BASE",
  planTableSubtitle: "Quadro territoriale delle aree di ricerca",
  documentSource: "Programma Annuale delle Installazioni Fisse per la Telefonia Mobile 2026",
  regulatoryReference: "Regolamento comunale per l'installazione e l'esercizio degli impianti di telecomunicazione per telefonia mobile (Delibera C.C. n. 131 del 10/07/2023, art. 10)",
  
  // Impostazioni Cartografiche
  mapCenter: [44.6983, 10.6307] as [number, number], // [lat, lng]
  initialZoom: 12,
  minZoom: 10,
  maxZoom: 18,
  
  // Chiave API CARTO
  cartoApiKey: 'cb1_31t8_1_03ebbe8b695b97318ef305c8',

  // Mappe di base
  defaultBaseMap: 'positron' as BaseMapId,
  baseMaps: [
    {
      id: 'positron' as BaseMapId,
      name: 'CARTO Positron (Chiara)',
      url: 'https://basemaps.cartocdn.com/rastertiles/light_all/{z}/{x}/{y}.png?key=cb1_31t8_1_03ebbe8b695b97318ef305c8',
      attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    },
    {
      id: 'voyager' as BaseMapId,
      name: 'CARTO Voyager (Dettaglio)',
      url: 'https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=cb1_31t8_1_03ebbe8b695b97318ef305c8',
      attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    },
    {
      id: 'dark' as BaseMapId,
      name: 'CARTO Dark Matter (Scura)',
      url: 'https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=cb1_31t8_1_03ebbe8b695b97318ef305c8',
      attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    },
    {
      id: 'satellite' as BaseMapId,
      name: 'Ortofoto Satellitare Esri',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: '&copy; Esri &mdash; Maxar, Earthstar Geographics'
    }
  ],

  // Layer predefiniti
  defaultLayers: {
    areeRicerca: true,
    sitiPuntuali: true,
    impiantiEsistenti: true,
    buffer150m: true,
    ambiti: true,
    confineComunale: true,
    etichette: true // Attivo con le etichette formato RE-26-xxx / RE-27-xxx
  } as LayerVisibility,

  // Tematizzazione GIS ufficiale (Conforme alle Linee Guida Comunali)
  // 1. TIPO DI INTERVENTO (Determina il COLORE)
  tipiIntervento: {
    nuovo_impianto: {
      id: 'nuovo_impianto' as TipoIntervento,
      label: 'Nuovo impianto',
      color: '#EF4444', // Rosso
      borderColor: '#B91C1C',
      bgBadge: 'bg-red-50 text-red-700 border-red-200'
    },
    potenziamento: {
      id: 'potenziamento' as TipoIntervento,
      label: 'Potenziamento',
      color: '#F97316', // Arancione
      borderColor: '#C2410C',
      bgBadge: 'bg-orange-50 text-orange-700 border-orange-200'
    },
    co_siting: {
      id: 'co_siting' as TipoIntervento,
      label: 'Co-siting',
      color: '#2563EB', // Blu
      borderColor: '#1D4ED8',
      bgBadge: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    delocalizzazione: {
      id: 'delocalizzazione' as TipoIntervento,
      label: 'Delocalizzazione',
      color: '#9333EA', // Viola
      borderColor: '#7E22CE',
      bgBadge: 'bg-purple-50 text-purple-700 border-purple-200'
    }
  },

  // 2. PERSISTENZA NEL PIANO (Determina la FORMA GEOMETRICA)
  formePersistenza: {
    nuova_area: {
      shape: 'circle' as const,
      label: 'Nuova proposta (NO)',
      description: 'Nuova proposta introdotta nel Piano corrente'
    },
    gia_presente: {
      shape: 'triangle' as const,
      label: 'Già nel piano precedente (SI)',
      description: 'Proposta già presente nel Piano annuale precedente'
    },
    sito_puntuale_istanza: {
      shape: 'pin' as const,
      label: 'Sito puntuale (Istanza)',
      description: 'Localizzazione puntuale oggetto di specifica istanza'
    }
  },

  // Palette di supporto cartografico
  palette: {
    bufferFill: '#0E8C9B',        // Riempimento buffer 150m
    bufferStroke: '#086873',      // Bordo buffer 150m
    confineComunale: '#1E293B',   // Bordo scuro confine amministrativo
  },

  // Formattatore del codice etichetta (es. RE26-001 -> RE-26-001)
  formatProposalCode: (code: string): string => {
    if (!code) return '';
    // Converte RE26-001 o RE26-N01 in RE-26-001 / RE-26-N01
    return code.replace(/^RE(\d{2})-?/, 'RE-$1-');
  },

  // Ambiti Istituzionali
  ambitiList: [
    'TUTTI',
    'A',
    'B',
    'C',
    'D',
    'E',
    'F',
    'G',
    'H',
    'CENTRO STORICO'
  ] as const
};
