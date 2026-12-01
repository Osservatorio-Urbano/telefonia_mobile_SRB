export type ProgramYear = 2026 | 2027;

export type TipoProposta = 'area_ricerca' | 'sito_puntuale';

export type PersistenzaProposta = 'gia_presente' | 'nuova_area' | 'sito_puntuale_istanza';

export type StatoProposta = 'area_di_ricerca' | 'istanza';

export type TipoIntervento = 'nuovo_impianto' | 'potenziamento' | 'co_siting' | 'delocalizzazione';

export type AmbitoLettera = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'CENTRO STORICO';

export interface SRBItem {
  id_pubblico: string;
  anno: number;
  ambito: AmbitoLettera | string;
  tipo: TipoProposta;
  persistenza: PersistenzaProposta;
  tipo_intervento: TipoIntervento;
  stato: StatoProposta;
  localita: string;
  raggio_m: number | null;
  fonte: string;
  precisione: string;
  procedimento?: string;
  note?: string;
  coordinates: [number, number]; // [lng, lat]
}

export interface ImpiantoEsistenteItem {
  id_pubblico: string;
  anno: number;
  anno_realizzazione: number | null;
  ambito: AmbitoLettera | string;
  stato_impianto: string;
  tecnologia: string;
  localita: string;
  fonte: string;
  precisione: string;
  coordinates: [number, number]; // [lng, lat]
}

export interface AmbitoItem {
  id: string;
  codice: string;
  lettera: string;
  nome: string;
  descrizione: string;
  color: string;
  quartieri: string[];
}

export interface FilterState {
  ambito: 'TUTTI' | AmbitoLettera | string;
  stato: 'TUTTI' | 'gia_presente' | 'nuova_area' | 'istanza';
  tipo: 'TUTTI' | TipoProposta;
  tipoIntervento: 'TUTTI' | TipoIntervento;
  searchQuery: string;
}

export interface LayerVisibility {
  areeRicerca: boolean;
  sitiPuntuali: boolean;
  impiantiEsistenti: boolean;
  buffer150m: boolean;
  ambiti: boolean;
  confineComunale: boolean;
  etichette: boolean;
}

export type BaseMapId = 'positron' | 'voyager' | 'dark' | 'satellite';

export type ActivePage = 'piano' | 'analisi' | 'info';

export interface KPIStats {
  totaleAree: number;
  nuoveAree: number;
  giaPresenti: number;
  sitiPuntuali: number;
  impiantiEsistenti: number;
  ambitiInteressati: number;
  nuovoImpiantoCount: number;
  potenziamentoCount: number;
  coSitingCount: number;
  delocalizzazioneCount: number;
}
