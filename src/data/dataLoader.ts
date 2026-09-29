import * as turf from '@turf/turf';
import { SRBItem, AmbitoItem, KPIStats } from '../types';

export interface LoadedData {
  items: SRBItem[];
  areeRicercaGeo: GeoJSON.FeatureCollection;
  sitiPuntualiGeo: GeoJSON.FeatureCollection;
  bufferGeo: GeoJSON.FeatureCollection;
  ambitiGeo: GeoJSON.FeatureCollection;
  confineGeo: GeoJSON.FeatureCollection;
  ambitiList: AmbitoItem[];
  kpis: KPIStats;
}

export async function loadSRBData(): Promise<LoadedData> {
  const [areeRes, sitiRes, ambitiRes, confineRes] = await Promise.all([
    fetch('./data/aree_ricerca_2026.geojson'),
    fetch('./data/siti_puntuali_2026.geojson'),
    fetch('./data/ambiti.geojson'),
    fetch('./data/confine_comune.geojson')
  ]);

  const areeRicercaGeo = (await areeRes.json()) as GeoJSON.FeatureCollection;
  const sitiPuntualiGeo = (await sitiRes.json()) as GeoJSON.FeatureCollection;
  const ambitiGeo = (await ambitiRes.json()) as GeoJSON.FeatureCollection;
  const confineGeo = (await confineRes.json()) as GeoJSON.FeatureCollection;

  // Calcolo Geografico Buffer 150m con Turf.js
  // REGOLA FONDAMENTALE: Raggio = 150 metri, Diametro = 300 metri
  const bufferFeatures: GeoJSON.Feature[] = [];
  for (const feat of areeRicercaGeo.features) {
    if (feat.geometry.type === 'Point') {
      try {
        const buf = turf.buffer(feat, 0.15, { units: 'kilometers', steps: 64 });
        if (buf) {
          buf.properties = {
            ...feat.properties,
            raggio_m: 150,
            diametro_m: 300,
            tipo_geometria: 'buffer_area_ricerca'
          };
          bufferFeatures.push(buf);
        }
      } catch (err) {
        console.warn('Errore calcolo buffer Turf:', err);
      }
    }
  }
  const bufferGeo = turf.featureCollection(bufferFeatures);

  // Mappatura Items unificata per la visualizzazione e la tabella
  const items: SRBItem[] = [];

  for (const feat of areeRicercaGeo.features) {
    const p = feat.properties as any;
    const coords = (feat.geometry as GeoJSON.Point).coordinates as [number, number];
    items.push({
      id_pubblico: p.id_pubblico,
      anno: p.anno,
      ambito: p.ambito,
      tipo: p.tipo,
      persistenza: p.persistenza,
      tipo_intervento: p.tipo_intervento || (p.persistenza === 'nuova_area' ? 'nuovo_impianto' : 'potenziamento'),
      stato: p.stato,
      localita: p.localita,
      raggio_m: p.raggio_m || 150,
      fonte: p.fonte,
      precisione: p.precisione,
      note: p.note,
      coordinates: coords
    });
  }

  for (const feat of sitiPuntualiGeo.features) {
    const p = feat.properties as any;
    const coords = (feat.geometry as GeoJSON.Point).coordinates as [number, number];
    items.push({
      id_pubblico: p.id_pubblico,
      anno: p.anno,
      ambito: p.ambito,
      tipo: p.tipo,
      persistenza: p.persistenza,
      tipo_intervento: p.tipo_intervento || 'nuovo_impianto',
      stato: p.stato,
      localita: p.localita,
      raggio_m: null,
      fonte: p.fonte,
      precisione: p.precisione,
      procedimento: p.procedimento,
      note: p.note,
      coordinates: coords
    });
  }

  // Lista Ambiti
  const ambitiList: AmbitoItem[] = ambitiGeo.features.map((f: any) => ({
    id: f.properties.id,
    codice: f.properties.codice,
    lettera: f.properties.lettera,
    nome: f.properties.nome,
    descrizione: f.properties.descrizione,
    color: f.properties.color,
    quartieri: f.properties.quartieri || []
  }));

  // KPI sintetici ufficiali (Calcolati rigorosamente su dati reali)
  const totaleAree = items.filter(i => i.tipo === 'area_ricerca').length;
  const nuoveAree = items.filter(i => i.persistenza === 'nuova_area').length;
  const giaPresenti = items.filter(i => i.persistenza === 'gia_presente').length;
  const sitiPuntuali = items.filter(i => i.tipo === 'sito_puntuale').length;
  
  const ambitiSet = new Set(items.map(i => i.ambito));
  const ambitiInteressati = ambitiSet.size;

  const nuovoImpiantoCount = items.filter(i => i.tipo_intervento === 'nuovo_impianto').length;
  const potenziamentoCount = items.filter(i => i.tipo_intervento === 'potenziamento').length;
  const coSitingCount = items.filter(i => i.tipo_intervento === 'co_siting').length;
  const delocalizzazioneCount = items.filter(i => i.tipo_intervento === 'delocalizzazione').length;

  const kpis: KPIStats = {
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

  return {
    items,
    areeRicercaGeo,
    sitiPuntualiGeo,
    bufferGeo,
    ambitiGeo,
    confineGeo,
    ambitiList,
    kpis
  };
}
