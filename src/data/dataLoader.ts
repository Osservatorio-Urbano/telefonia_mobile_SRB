import * as turf from '@turf/turf';
import { SRBItem, ImpiantoEsistenteItem, AmbitoItem, KPIStats, ProgramYear } from '../types';

export interface LoadedYearData {
  year: ProgramYear;
  items: SRBItem[];
  impiantiEsistenti: ImpiantoEsistenteItem[];
  areeRicercaGeo: GeoJSON.FeatureCollection;
  sitiPuntualiGeo: GeoJSON.FeatureCollection;
  bufferGeo: GeoJSON.FeatureCollection;
  kpis: KPIStats;
}

export interface LoadedData {
  byYear: Record<ProgramYear, LoadedYearData>;
  allImpiantiEsistenti: ImpiantoEsistenteItem[];
  ambitiGeo: GeoJSON.FeatureCollection;
  confineGeo: GeoJSON.FeatureCollection;
  ambitiList: AmbitoItem[];
}

function buildYearData(
  year: ProgramYear,
  areeRicercaGeo: GeoJSON.FeatureCollection,
  sitiPuntualiGeo: GeoJSON.FeatureCollection,
  impiantiEsistentiGeo: GeoJSON.FeatureCollection | null
): LoadedYearData {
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

  const impiantiEsistenti: ImpiantoEsistenteItem[] = [];
  if (impiantiEsistentiGeo) {
    for (const feat of impiantiEsistentiGeo.features) {
      const p = feat.properties as any;
      const coords = (feat.geometry as GeoJSON.Point).coordinates as [number, number];
      impiantiEsistenti.push({
        id_pubblico: p.id_pubblico,
        anno: p.anno,
        anno_realizzazione: p.anno_realizzazione ?? null,
        ambito: p.ambito,
        stato_impianto: p.stato_impianto,
        tecnologia: p.tecnologia,
        localita: p.localita,
        fonte: p.fonte,
        precisione: p.precisione,
        coordinates: coords
      });
    }
  }

  const totaleAree = items.filter(i => i.tipo === 'area_ricerca').length;
  const nuoveAree = items.filter(i => i.persistenza === 'nuova_area').length;
  const giaPresenti = items.filter(i => i.persistenza === 'gia_presente').length;
  const sitiPuntuali = items.filter(i => i.tipo === 'sito_puntuale').length;
  const ambitiSet = new Set(items.map(i => i.ambito));

  const kpis: KPIStats = {
    totaleAree,
    nuoveAree,
    giaPresenti,
    sitiPuntuali,
    impiantiEsistenti: impiantiEsistenti.length,
    ambitiInteressati: ambitiSet.size,
    nuovoImpiantoCount: items.filter(i => i.tipo_intervento === 'nuovo_impianto').length,
    potenziamentoCount: items.filter(i => i.tipo_intervento === 'potenziamento').length,
    coSitingCount: items.filter(i => i.tipo_intervento === 'co_siting').length,
    delocalizzazioneCount: items.filter(i => i.tipo_intervento === 'delocalizzazione').length
  };

  return {
    year,
    items,
    impiantiEsistenti,
    areeRicercaGeo,
    sitiPuntualiGeo,
    bufferGeo,
    kpis
  };
}

export async function loadSRBData(): Promise<LoadedData> {
  const [
    aree26Res,
    siti26Res,
    aree27Res,
    siti27Res,
    esistenti27Res,
    ambitiRes,
    confineRes
  ] = await Promise.all([
    fetch('./data/aree_ricerca_2026.geojson'),
    fetch('./data/siti_puntuali_2026.geojson'),
    fetch('./data/aree_ricerca_2027_bozza.geojson'),
    fetch('./data/siti_puntuali_2027_bozza.geojson'),
    fetch('./data/impianti_esistenti_2027_bozza.geojson'),
    fetch('./data/ambiti.geojson'),
    fetch('./data/confine_comune.geojson')
  ]);

  const [
    aree26Geo,
    siti26Geo,
    aree27Geo,
    siti27Geo,
    esistenti27Geo,
    ambitiGeo,
    confineGeo
  ] = await Promise.all([
    aree26Res.json() as Promise<GeoJSON.FeatureCollection>,
    siti26Res.json() as Promise<GeoJSON.FeatureCollection>,
    aree27Res.json() as Promise<GeoJSON.FeatureCollection>,
    siti27Res.json() as Promise<GeoJSON.FeatureCollection>,
    esistenti27Res.json() as Promise<GeoJSON.FeatureCollection>,
    ambitiRes.json() as Promise<GeoJSON.FeatureCollection>,
    confineRes.json() as Promise<GeoJSON.FeatureCollection>
  ]);

  const ambitiList: AmbitoItem[] = ambitiGeo.features.map((f: any) => ({
    id: f.properties.id,
    codice: f.properties.codice,
    lettera: f.properties.lettera,
    nome: f.properties.nome,
    descrizione: f.properties.descrizione,
    color: f.properties.color,
    quartieri: f.properties.quartieri || []
  }));

  const year2026 = buildYearData(2026, aree26Geo, siti26Geo, null);
  const year2027 = buildYearData(2027, aree27Geo, siti27Geo, esistenti27Geo);

  return {
    byYear: {
      2026: year2026,
      2027: year2027
    },
    allImpiantiEsistenti: year2027.impiantiEsistenti,
    ambitiGeo,
    confineGeo,
    ambitiList
  };
}
