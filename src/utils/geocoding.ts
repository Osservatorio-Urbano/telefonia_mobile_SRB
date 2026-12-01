import { AddressSuggestion, ImpiantoEsistenteItem, SRBItem } from '../types';

// Bounding box del territorio comunale di Reggio Emilia
const RE_BBOX = {
  minLng: 10.47,
  minLat: 44.59,
  maxLng: 10.79,
  maxLat: 44.79,
};

function isInsideReggioBbox(lng: number, lat: number): boolean {
  return (
    lng >= RE_BBOX.minLng &&
    lng <= RE_BBOX.maxLng &&
    lat >= RE_BBOX.minLat &&
    lat <= RE_BBOX.maxLat
  );
}

function formatNominatimSuggestion(item: any, index: number): AddressSuggestion | null {
  const lat = parseFloat(item.lat);
  const lng = parseFloat(item.lon);
  if (Number.isNaN(lat) || Number.isNaN(lng) || !isInsideReggioBbox(lng, lat)) {
    return null;
  }

  const addr = item.address || {};
  const road =
    addr.road ||
    addr.pedestrian ||
    addr.footway ||
    addr.square ||
    addr.hamlet ||
    addr.suburb ||
    addr.neighbourhood ||
    item.name ||
    '';
  const houseNumber = addr.house_number ? `, ${addr.house_number}` : '';
  const suburb = addr.suburb || addr.quarter || addr.village || addr.hamlet || '';
  const postcode = addr.postcode ? `${addr.postcode} ` : '';

  const shortLabel = road
    ? `${road}${houseNumber}`
    : (item.display_name || '').split(',').slice(0, 2).join(',').trim();

  const subParts = [suburb, `${postcode}Reggio Emilia`].filter(
    (p, idx, arr) => p && p.trim() !== '' && arr.indexOf(p) === idx && !shortLabel.toLowerCase().includes(p.toLowerCase())
  );
  const subLabel = subParts.join(' · ') || 'Reggio Emilia (RE)';

  return {
    id: `nom-${item.place_id || index}`,
    label: `${shortLabel} — ${subLabel}`,
    shortLabel,
    subLabel,
    coordinates: [lng, lat],
    source: 'nominatim',
  };
}

function formatPhotonSuggestion(feat: any, index: number): AddressSuggestion | null {
  const coords = feat?.geometry?.coordinates;
  if (!Array.isArray(coords) || coords.length < 2) return null;
  const [lng, lat] = coords;
  if (!isInsideReggioBbox(lng, lat)) return null;

  const p = feat.properties || {};
  const street = p.street || p.name || '';
  if (!street) return null;

  const houseNumber = p.housenumber ? `, ${p.housenumber}` : '';
  const shortLabel = `${street}${houseNumber}`;
  const locality = p.district || p.locality || p.city || 'Reggio Emilia';
  const postcode = p.postcode ? `${p.postcode} ` : '';
  const subLabel =
    locality.toLowerCase().includes('reggio')
      ? `${postcode}Reggio Emilia`
      : `${locality} · ${postcode}Reggio Emilia`;

  return {
    id: `pho-${p.osm_id || index}-${index}`,
    label: `${shortLabel} — ${subLabel}`,
    shortLabel,
    subLabel,
    coordinates: [lng, lat],
    source: 'photon',
  };
}

export function searchLocalDatasetStreets(
  query: string,
  items: SRBItem[],
  impiantiEsistenti: ImpiantoEsistenteItem[]
): AddressSuggestion[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  const matches: AddressSuggestion[] = [];
  const seen = new Set<string>();

  for (const site of impiantiEsistenti) {
    if (site.localita.toLowerCase().includes(q)) {
      const key = site.localita.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        matches.push({
          id: `ds-ex-${site.id_pubblico}`,
          label: `${site.localita} — Località censita (Ambito ${site.ambito})`,
          shortLabel: site.localita,
          subLabel: `Toponimo da censimento · Ambito ${site.ambito}`,
          coordinates: site.coordinates,
          source: 'dataset',
        });
      }
    }
    if (matches.length >= 4) break;
  }

  for (const item of items) {
    if (item.localita.toLowerCase().includes(q)) {
      const key = item.localita.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        matches.push({
          id: `ds-pr-${item.id_pubblico}`,
          label: `${item.localita} — Località di piano (Ambito ${item.ambito})`,
          shortLabel: item.localita,
          subLabel: `Toponimo di piano · Ambito ${item.ambito}`,
          coordinates: item.coordinates,
          source: 'dataset',
        });
      }
    }
    if (matches.length >= 6) break;
  }

  return matches;
}

export async function searchReggioEmiliaAddress(
  rawQuery: string,
  items: SRBItem[],
  impiantiEsistenti: ImpiantoEsistenteItem[],
  signal?: AbortSignal
): Promise<AddressSuggestion[]> {
  const trimmed = rawQuery.trim();
  if (trimmed.length < 2) return [];

  const hasCity = /reggio\s*(nell['’]\s*)?emilia/i.test(trimmed);
  const queryWithCity = hasCity ? trimmed : `${trimmed}, Reggio Emilia`;

  const remoteResults: AddressSuggestion[] = [];

  // 1. Tentativo primario: OpenStreetMap Nominatim (vincolato al Comune di Reggio Emilia)
  try {
    const params = new URLSearchParams({
      q: queryWithCity,
      format: 'jsonv2',
      addressdetails: '1',
      countrycodes: 'it',
      viewbox: `${RE_BBOX.minLng},${RE_BBOX.maxLat},${RE_BBOX.maxLng},${RE_BBOX.minLat}`,
      bounded: '1',
      limit: '7',
      'accept-language': 'it',
    });

    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
      signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        const seenLabels = new Set<string>();
        data.forEach((entry, idx) => {
          const parsed = formatNominatimSuggestion(entry, idx);
          if (parsed) {
            const dedupeKey = `${parsed.shortLabel.toLowerCase()}|${parsed.subLabel?.toLowerCase() || ''}`;
            if (!seenLabels.has(dedupeKey)) {
              seenLabels.add(dedupeKey);
              remoteResults.push(parsed);
            }
          }
        });
      }
    }
  } catch (err: any) {
    if (err?.name === 'AbortError') throw err;
    console.warn('Geocoding Nominatim non disponibile, avvio fallback Photon:', err);
  }

  // 2. Fallback: Komoot Photon (OSM geocoder veloce, supporta ricerche parziali su vie)
  if (remoteResults.length === 0) {
    try {
      const params = new URLSearchParams({
        q: queryWithCity,
        lat: '44.6983',
        lon: '10.6307',
        bbox: `${RE_BBOX.minLng},${RE_BBOX.minLat},${RE_BBOX.maxLng},${RE_BBOX.maxLat}`,
        limit: '7',
        lang: 'it',
      });

      const res = await fetch(`https://photon.komoot.io/api/?${params.toString()}`, {
        signal,
        headers: {
          Accept: 'application/json',
        },
      });

      if (res.ok) {
        const data = await res.json();
        const features = Array.isArray(data?.features) ? data.features : [];
        const seenLabels = new Set<string>();
        features.forEach((feat: any, idx: number) => {
          const parsed = formatPhotonSuggestion(feat, idx);
          if (parsed) {
            const dedupeKey = `${parsed.shortLabel.toLowerCase()}|${parsed.subLabel?.toLowerCase() || ''}`;
            if (!seenLabels.has(dedupeKey)) {
              seenLabels.add(dedupeKey);
              remoteResults.push(parsed);
            }
          }
        });
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') throw err;
      console.warn('Geocoding Photon non disponibile:', err);
    }
  }

  // 3. Suggerimenti locali dai dataset (utili se offline o per località di piano)
  const localResults = searchLocalDatasetStreets(trimmed, items, impiantiEsistenti);

  if (remoteResults.length > 0) {
    // Aggiungi eventuali toponimi locali distinti in coda (massimo 2)
    const existingShorts = new Set(remoteResults.map(r => r.shortLabel.toLowerCase()));
    const extraLocals = localResults
      .filter(l => !existingShorts.has(l.shortLabel.toLowerCase()))
      .slice(0, 2);
    return [...remoteResults, ...extraLocals];
  }

  return localResults;
}

export async function reverseGeocodeReggioEmilia(
  coordinates: [number, number]
): Promise<AddressSuggestion> {
  const [lng, lat] = coordinates;
  const coordStr = `${lat.toFixed(5)}° N, ${lng.toFixed(5)}° E`;

  try {
    const params = new URLSearchParams({
      lat: String(lat),
      lon: String(lng),
      format: 'jsonv2',
      addressdetails: '1',
      'accept-language': 'it',
    });

    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`, {
      headers: { Accept: 'application/json' },
    });

    if (res.ok) {
      const data = await res.json();
      const addr = data?.address || {};
      const road = addr.road || addr.pedestrian || addr.footway || addr.square || addr.suburb || '';
      const houseNumber = addr.house_number ? `, ${addr.house_number}` : '';
      if (road) {
        const shortLabel = `${road}${houseNumber}`;
        const suburb = addr.suburb || addr.quarter || addr.village || '';
        const subLabel = suburb ? `${suburb} · Reggio Emilia` : 'Reggio Emilia (RE)';
        return {
          id: `click-${lat.toFixed(5)}-${lng.toFixed(5)}`,
          label: `${shortLabel} — ${subLabel}`,
          shortLabel,
          subLabel,
          coordinates,
          source: 'map_click',
        };
      }
    }
  } catch (err) {
    console.warn('Reverse geocoding non riuscito:', err);
  }

  return {
    id: `click-${lat.toFixed(5)}-${lng.toFixed(5)}`,
    label: `Punto selezionato su mappa (${coordStr})`,
    shortLabel: `Punto su mappa (${coordStr})`,
    subLabel: 'Reggio Emilia (RE)',
    coordinates,
    source: 'map_click',
  };
}
