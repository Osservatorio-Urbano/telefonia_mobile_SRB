import * as turf from '@turf/turf';
import {
  AddressSearchPoint,
  CardinalDirection,
  ImpiantoEsistenteItem,
  ProgramYear,
  ProximityMatch,
  SRBItem,
} from '../types';
import { APP_CONFIG } from '../config';

const CARDINAL_LABELS: Record<CardinalDirection, string> = {
  N: 'Nord',
  NE: 'Nord-Est',
  E: 'Est',
  SE: 'Sud-Est',
  S: 'Sud',
  SO: 'Sud-Ovest',
  O: 'Ovest',
  NO: 'Nord-Ovest',
};

export function bearingToCardinal(bearing: number): {
  cardinal: CardinalDirection;
  cardinalLabel: string;
  quadrant: 'N' | 'E' | 'S' | 'O';
} {
  // Normalizza -180..180 -> 0..360 (0 = Nord, 90 = Est, 180 = Sud, 270 = Ovest)
  const deg = ((bearing % 360) + 360) % 360;

  let cardinal: CardinalDirection = 'N';
  if (deg >= 337.5 || deg < 22.5) cardinal = 'N';
  else if (deg < 67.5) cardinal = 'NE';
  else if (deg < 112.5) cardinal = 'E';
  else if (deg < 157.5) cardinal = 'SE';
  else if (deg < 202.5) cardinal = 'S';
  else if (deg < 247.5) cardinal = 'SO';
  else if (deg < 292.5) cardinal = 'O';
  else cardinal = 'NO';

  let quadrant: 'N' | 'E' | 'S' | 'O' = 'N';
  if (deg >= 315 || deg < 45) quadrant = 'N';
  else if (deg < 135) quadrant = 'E';
  else if (deg < 225) quadrant = 'S';
  else quadrant = 'O';

  return {
    cardinal,
    cardinalLabel: CARDINAL_LABELS[cardinal],
    quadrant,
  };
}

export interface ProximitySummary {
  total: number;
  esistentiAttivi: number;
  inRealizzazione: number;
  dismessi: number;
  proposteAree: number;
  sitiPuntuali: number;
  intersecanti: number;
  byQuadrant: { N: number; E: number; S: number; O: number };
}

export function computeProximityMatches(
  origin: AddressSearchPoint,
  proposals: SRBItem[],
  impiantiEsistenti: ImpiantoEsistenteItem[],
  includeExisting: boolean
): { matches: ProximityMatch[]; summary: ProximitySummary } {
  const fromPt = turf.point(origin.coordinates);
  const radiusM = origin.radiusMeters;
  const matches: ProximityMatch[] = [];

  // 1. Proposte di Piano (Aree di ricerca e Siti puntuali)
  for (const item of proposals) {
    const toPt = turf.point(item.coordinates);
    const distM = Math.round(turf.distance(fromPt, toPt, { units: 'kilometers' }) * 1000);
    const areaRadius = item.tipo === 'area_ricerca' ? item.raggio_m || 150 : 0;

    // Include se il centroide è entro il raggio, oppure se il buffer di 150m dell'area di ricerca interseca il raggio
    if (distM <= radiusM + areaRadius) {
      const bearing = turf.bearing(fromPt, toPt);
      const { cardinal, cardinalLabel, quadrant } = bearingToCardinal(bearing);
      const intervento =
        APP_CONFIG.tipiIntervento[item.tipo_intervento]?.label || item.tipo_intervento;
      const intersectsOnly = distM > radiusM;

      matches.push({
        id: `prop-${item.id_pubblico}`,
        id_pubblico: item.id_pubblico,
        kind: 'proposta',
        distanceMeters: distM,
        bearingDegrees: Math.round(((bearing % 360) + 360) % 360),
        cardinal,
        cardinalLabel,
        quadrant,
        intersectsOnly,
        localita: item.localita,
        ambito: item.ambito,
        categoriaLabel:
          item.tipo === 'sito_puntuale'
            ? `Sito puntuale · ${intervento}`
            : `Area di ricerca (R 150 m) · ${intervento}`,
        statoLabel:
          item.stato === 'istanza'
            ? 'Istanza autorizzativa'
            : item.persistenza === 'nuova_area'
            ? `Nuova proposta Piano ${item.anno}`
            : `In programmazione (già presente)`,
        annoLabel: `Piano ${item.anno}`,
        coordinates: item.coordinates,
        item,
      });
    }
  }

  // 2. Impianti Esistenti / Autorizzati / In corso di realizzazione
  if (includeExisting) {
    for (const site of impiantiEsistenti) {
      const toPt = turf.point(site.coordinates);
      const distM = Math.round(turf.distance(fromPt, toPt, { units: 'kilometers' }) * 1000);
      if (distM <= radiusM) {
        const bearing = turf.bearing(fromPt, toPt);
        const { cardinal, cardinalLabel, quadrant } = bearingToCardinal(bearing);

        matches.push({
          id: `ex-${site.id_pubblico}`,
          id_pubblico: site.id_pubblico,
          kind: 'esistente',
          distanceMeters: distM,
          bearingDegrees: Math.round(((bearing % 360) + 360) % 360),
          cardinal,
          cardinalLabel,
          quadrant,
          intersectsOnly: false,
          localita: site.localita,
          ambito: site.ambito,
          categoriaLabel: 'Impianto censito (esistente / autorizzato)',
          statoLabel: site.stato_impianto || 'Autorizzato',
          tecnologia: site.tecnologia || 'N.D.',
          annoLabel: site.anno_realizzazione ? String(site.anno_realizzazione) : 'N.D.',
          coordinates: site.coordinates,
          existingSite: site,
        });
      }
    }
  }

  matches.sort((a, b) => a.distanceMeters - b.distanceMeters);

  const summary: ProximitySummary = {
    total: matches.length,
    esistentiAttivi: 0,
    inRealizzazione: 0,
    dismessi: 0,
    proposteAree: 0,
    sitiPuntuali: 0,
    intersecanti: 0,
    byQuadrant: { N: 0, E: 0, S: 0, O: 0 },
  };

  for (const m of matches) {
    summary.byQuadrant[m.quadrant] += 1;
    if (m.intersectsOnly) summary.intersecanti += 1;

    if (m.kind === 'esistente') {
      const s = m.statoLabel.toLowerCase();
      if (s.includes('dismesso')) summary.dismessi += 1;
      else if (s.includes('corso') || s.includes('non realizzato') || s.includes('autorizz')) {
        if (s.includes('realizzato') && !s.includes('non realizzato') && !s.includes('corso')) {
          summary.esistentiAttivi += 1;
        } else {
          summary.inRealizzazione += 1;
        }
      } else {
        summary.esistentiAttivi += 1;
      }
    } else if (m.item?.tipo === 'sito_puntuale') {
      summary.sitiPuntuali += 1;
    } else {
      summary.proposteAree += 1;
    }
  }

  return { matches, summary };
}

export function exportProximityCsv(
  origin: AddressSearchPoint,
  matches: ProximityMatch[],
  selectedYear: ProgramYear
): void {
  const headers = [
    'Indirizzo_Ricercato',
    'Raggio_Ricerca_m',
    'Codice_Pubblico',
    'Distanza_m',
    'Direzione',
    'Quadrante',
    'Nota_Raggio',
    'Categoria',
    'Stato_Attuale',
    'Tecnologia',
    'Anno_Realizzazione_o_Piano',
    'Ubicazione_Localita',
    'Ambito_SIT',
    'Latitudine_WGS84',
    'Longitudine_WGS84',
  ];

  const rows = matches.map(m => [
    `"${origin.shortLabel.replace(/"/g, '""')}"`,
    origin.radiusMeters,
    APP_CONFIG.formatProposalCode(m.id_pubblico),
    m.distanceMeters,
    `"${m.cardinalLabel} (${m.cardinal})"`,
    m.quadrant,
    m.intersectsOnly ? '"Area ricerca 150m interseca il raggio"' : '"Entro il raggio"',
    `"${m.categoriaLabel.replace(/"/g, '""')}"`,
    `"${m.statoLabel.replace(/"/g, '""')}"`,
    `"${(m.tecnologia || 'Non specificata (fase di piano)').replace(/"/g, '""')}"`,
    `"${m.annoLabel}"`,
    `"${m.localita.replace(/"/g, '""')}"`,
    `"${m.ambito}"`,
    m.coordinates[1].toFixed(6),
    m.coordinates[0].toFixed(6),
  ]);

  const bom = '\uFEFF';
  const csvContent = bom + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const slug = origin.shortLabel
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 40);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute(
    'download',
    `censimento_srb_${slug || 'indirizzo'}_r${origin.radiusMeters}m_piano${selectedYear}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function openPrintableProximityReport(
  origin: AddressSearchPoint,
  matches: ProximityMatch[],
  summary: ProximitySummary,
  selectedYear: ProgramYear,
  includeExisting: boolean
): void {
  const win = window.open('', '_blank', 'width=1050,height=900');
  if (!win) {
    alert('Consenti l’apertura delle finestre pop-up nel browser per generare la scheda stampabile con planimetria.');
    return;
  }

  const nowStr = new Date().toLocaleDateString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const [originLng, originLat] = origin.coordinates;
  const progLabel = APP_CONFIG.programs[selectedYear]?.label || `Programma ${selectedYear}`;

  const mapDataPayload = JSON.stringify({
    origin: {
      lat: originLat,
      lng: originLng,
      label: origin.shortLabel,
      radiusMeters: origin.radiusMeters,
    },
    tileUrl: APP_CONFIG.baseMaps[0].url,
    markers: matches.map((m, idx) => ({
      num: idx + 1,
      code: APP_CONFIG.formatProposalCode(m.id_pubblico),
      lat: m.coordinates[1],
      lng: m.coordinates[0],
      kind: m.kind,
      isArea: m.item?.tipo === 'area_ricerca',
      color:
        m.kind === 'esistente'
          ? m.statoLabel.toLowerCase().includes('dismesso')
            ? '#64748B'
            : m.statoLabel.toLowerCase().includes('corso') ||
              m.statoLabel.toLowerCase().includes('non realizzato')
            ? '#D97706'
            : '#0F766E'
          : APP_CONFIG.tipiIntervento[m.item?.tipo_intervento || 'nuovo_impianto']?.color || '#EF4444',
      distanceMeters: m.distanceMeters,
      cardinal: m.cardinal,
    })),
  });

  const rowsHtml =
    matches.length === 0
      ? `<tr><td colspan="8" style="text-align:center; padding:18px; color:#5A7079;">Nessun impianto o proposta censita individuata nel raggio di ${origin.radiusMeters} metri dall'indirizzo selezionato.</td></tr>`
      : matches
          .map((m, idx) => {
            const code = APP_CONFIG.formatProposalCode(m.id_pubblico);
            const badgeBg =
              m.kind === 'esistente'
                ? '#ECFDF5'
                : m.item?.tipo === 'sito_puntuale'
                ? '#E0F2FE'
                : '#FEF2F2';
            const badgeColor =
              m.kind === 'esistente'
                ? '#047857'
                : m.item?.tipo === 'sito_puntuale'
                ? '#0369A1'
                : '#B91C1C';
            return `
              <tr>
                <td style="font-weight:800; text-align:center;">${idx + 1}</td>
                <td style="font-weight:800; white-space:nowrap;">${escapeHtml(code)}</td>
                <td style="white-space:nowrap;">
                  <strong>${m.distanceMeters} m</strong>
                  <span style="display:inline-block; margin-left:4px; padding:1px 5px; border-radius:4px; background:#E8F7FA; color:#086873; font-size:10px; font-weight:800;">${m.cardinal}</span>
                  ${
                    m.intersectsOnly
                      ? '<div style="font-size:9px; color:#9A3412; font-weight:700;">Buffer 150 m interseca il raggio</div>'
                      : ''
                  }
                </td>
                <td>
                  <span style="display:inline-block; padding:2px 6px; border-radius:999px; background:${badgeBg}; color:${badgeColor}; font-size:10px; font-weight:800;">
                    ${escapeHtml(m.categoriaLabel)}
                  </span>
                </td>
                <td>
                  <div style="font-weight:700;">${escapeHtml(m.localita)}</div>
                  <div style="font-size:9.5px; color:#5A7079;">Ambito ${escapeHtml(m.ambito)} · ${m.coordinates[1].toFixed(5)}°N, ${m.coordinates[0].toFixed(5)}°E</div>
                </td>
                <td>${escapeHtml(m.statoLabel)}</td>
                <td>${escapeHtml(m.tecnologia || '—')}</td>
                <td style="white-space:nowrap;">${escapeHtml(m.annoLabel)}</td>
              </tr>
            `;
          })
          .join('');

  const html = `<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8" />
  <title>Scheda Censimento SRB — ${escapeHtml(origin.shortLabel)} (Raggio ${origin.radiusMeters} m)</title>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: 'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif;
      color: #132228;
      margin: 0;
      padding: 20px 28px;
      background: #FFFFFF;
      font-size: 11.5px;
      line-height: 1.4;
    }
    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 14px;
      background: #F0F9FB;
      border: 1px solid rgba(14,140,155,0.25);
      border-radius: 12px;
      margin-bottom: 16px;
    }
    .btn-print {
      background: #0E8C9B;
      color: #FFFFFF;
      border: none;
      padding: 8px 16px;
      border-radius: 8px;
      font-weight: 800;
      font-size: 12px;
      cursor: pointer;
    }
    .btn-print:hover { background: #086873; }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #0E8C9B;
      padding-bottom: 12px;
      margin-bottom: 14px;
    }
    .title-kicker {
      font-size: 10px;
      font-weight: 800;
      color: #0E8C9B;
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }
    h1 {
      font-size: 18px;
      font-weight: 900;
      margin: 2px 0 4px 0;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      margin-bottom: 14px;
    }
    .meta-card {
      background: #F7FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      padding: 8px 10px;
    }
    .meta-label {
      font-size: 9px;
      font-weight: 800;
      text-transform: uppercase;
      color: #5A7079;
    }
    .meta-value {
      font-size: 13px;
      font-weight: 900;
      color: #132228;
      margin-top: 2px;
    }
    #report-map {
      width: 100%;
      height: 360px;
      border-radius: 12px;
      border: 1.5px solid #CBD5E1;
      margin-bottom: 10px;
    }
    .map-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      font-size: 10px;
      color: #334155;
      margin-bottom: 16px;
      padding: 6px 10px;
      background: #F8FAFC;
      border-radius: 8px;
      border: 1px solid #E2E8F0;
    }
    .legend-item { display: inline-flex; align-items: center; gap: 5px; font-weight: 700; }
    .dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; border: 1.5px solid #fff; box-shadow: 0 0 0 1px rgba(0,0,0,0.2); }
    .diamond { width: 9px; height: 9px; transform: rotate(45deg); display: inline-block; border: 1.5px solid #fff; box-shadow: 0 0 0 1px rgba(0,0,0,0.2); }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10.5px;
      margin-bottom: 14px;
    }
    th {
      background: #F1F5F9;
      text-align: left;
      padding: 7px 8px;
      font-size: 9.5px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #475569;
      border-bottom: 1.5px solid #CBD5E1;
    }
    td {
      padding: 6px 8px;
      border-bottom: 1px solid #E2E8F0;
      vertical-align: top;
    }
    .notice {
      background: #FFFBEB;
      border: 1px solid #FDE68A;
      color: #78350F;
      padding: 10px 12px;
      border-radius: 10px;
      font-size: 10px;
      line-height: 1.45;
    }
    @media print {
      body { padding: 0; }
      .no-print { display: none !important; }
      #report-map { height: 320px; break-inside: avoid; }
      tr { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="toolbar no-print">
    <div>
      <strong>Anteprima Scheda Stampabile / PDF</strong> — Attendi il caricamento della planimetria e premi il pulsante per stampare o salvare in PDF.
    </div>
    <button class="btn-print" onclick="window.print()">Stampa / Salva PDF</button>
  </div>

  <div class="header">
    <div>
      <div class="title-kicker">Comune di Reggio Emilia · WebGIS Programma Stazioni Radio Base</div>
      <h1>Censimento Impianti nel Raggio di ${origin.radiusMeters} metri</h1>
      <div style="font-size:12px; font-weight:700; color:#334155;">
        Indirizzo di riferimento: <span style="color:#086873;">${escapeHtml(origin.shortLabel)}</span>
        <span style="color:#64748B; font-weight:500;">(${originLat.toFixed(5)}° N, ${originLng.toFixed(5)}° E)</span>
      </div>
    </div>
    <div style="text-align:right; font-size:10px; color:#475569;">
      <div><strong>Riferimento:</strong> ${escapeHtml(progLabel)}</div>
      <div><strong>Generato il:</strong> ${escapeHtml(nowStr)}</div>
      <div><strong>Quadranti:</strong> N: ${summary.byQuadrant.N} · E: ${summary.byQuadrant.E} · S: ${summary.byQuadrant.S} · O: ${summary.byQuadrant.O}</div>
    </div>
  </div>

  <div class="meta-grid">
    <div class="meta-card">
      <div class="meta-label">Totale Individuati</div>
      <div class="meta-value">${summary.total} elementi</div>
    </div>
    <div class="meta-card">
      <div class="meta-label">Esistenti / Autorizzati</div>
      <div class="meta-value" style="color:#0F766E;">${summary.esistentiAttivi}</div>
    </div>
    <div class="meta-card">
      <div class="meta-label">In Realizzazione</div>
      <div class="meta-value" style="color:#D97706;">${summary.inRealizzazione}</div>
    </div>
    <div class="meta-card">
      <div class="meta-label">Aree Ricerca / Istanze</div>
      <div class="meta-value" style="color:#B91C1C;">${summary.proposteAree + summary.sitiPuntuali}</div>
    </div>
  </div>

  <div id="report-map"></div>
  <div class="map-legend">
    <span class="legend-item"><span class="dot" style="background:#4F46E5;"></span> Indirizzo cercato (R = ${origin.radiusMeters} m)</span>
    <span class="legend-item"><span class="diamond" style="background:#0F766E;"></span> Impianto esistente/autorizzato</span>
    <span class="legend-item"><span class="diamond" style="background:#D97706;"></span> In corso di realizzazione</span>
    <span class="legend-item"><span class="dot" style="background:#EF4444;"></span> Nuovo impianto (Proposta)</span>
    <span class="legend-item"><span class="dot" style="background:#F97316;"></span> Potenziamento</span>
    <span class="legend-item"><span class="dot" style="background:#2563EB;"></span> Co-siting</span>
    <span class="legend-item"><span class="dot" style="background:#9333EA;"></span> Delocalizzazione</span>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width:28px; text-align:center;">#</th>
        <th>Codice</th>
        <th>Distanza & Dir.</th>
        <th>Tipologia</th>
        <th>Ubicazione / Coordinate</th>
        <th>Stato attuale</th>
        <th>Tecnologia</th>
        <th>Anno</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="notice">
    <strong>Note istituzionali e limiti dei dati pubblici:</strong><br/>
    1. <em>Riservatezza commerciale:</em> ai sensi del Regolamento Comunale SRB (Delibera C.C. n. 131/2023), il WebGIS pubblico non riporta la denominazione dei singoli gestori telefonici o delle società proprietarie delle infrastrutture. Tali dati sono eventualmente acquisibili tramite istanza di accesso agli atti presso gli uffici comunali competenti.<br/>
    2. <em>Ambito del censimento:</em> la scheda integra le proposte del <strong>${escapeHtml(progLabel)}</strong>${
    includeExisting
      ? ' e il layer degli <strong>impianti esistenti/autorizzati censiti nella bozza preliminare 2027 (2 piani gestori acquisiti)</strong>, in attesa del consolidamento completo di tutti gli operatori.'
      : '.'
  } Le aree di ricerca di raggio 150 m hanno valore esclusivamente pianificatorio e non rappresentano livelli di campo elettromagnetico.
  </div>

  <script>
    (function() {
      const payload = ${mapDataPayload};
      const map = L.map('report-map', { zoomControl: false, attributionControl: true });
      L.tileLayer(payload.tileUrl, { maxZoom: 19 }).addTo(map);

      const center = [payload.origin.lat, payload.origin.lng];
      const circle = L.circle(center, {
        radius: payload.origin.radiusMeters,
        color: '#4F46E5',
        weight: 2,
        dashArray: '6, 5',
        fillColor: '#4F46E5',
        fillOpacity: 0.07
      }).addTo(map);

      // Assi cardinali N-S e E-O
      const dLat = payload.origin.radiusMeters / 111320;
      const dLng = payload.origin.radiusMeters / (111320 * Math.cos(payload.origin.lat * Math.PI / 180));
      L.polyline([[payload.origin.lat - dLat, payload.origin.lng], [payload.origin.lat + dLat, payload.origin.lng]], {
        color: '#4F46E5', weight: 1, opacity: 0.45, dashArray: '3, 4'
      }).addTo(map);
      L.polyline([[payload.origin.lat, payload.origin.lng - dLng], [payload.origin.lat, payload.origin.lng + dLng]], {
        color: '#4F46E5', weight: 1, opacity: 0.45, dashArray: '3, 4'
      }).addTo(map);

      const compassPts = [
        ['N', payload.origin.lat + dLat, payload.origin.lng],
        ['S', payload.origin.lat - dLat, payload.origin.lng],
        ['E', payload.origin.lat, payload.origin.lng + dLng],
        ['O', payload.origin.lat, payload.origin.lng - dLng]
      ];
      compassPts.forEach(([lbl, la, lo]) => {
        L.marker([la, lo], {
          interactive: false,
          icon: L.divIcon({
            className: '',
            html: '<div style="width:18px;height:18px;border-radius:50%;background:#4F46E5;color:#fff;font-size:10px;font-weight:900;display:flex;align-items:center;justify-content:center;border:1.5px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,0.3);">' + lbl + '</div>',
            iconSize: [18, 18],
            iconAnchor: [9, 9]
          })
        }).addTo(map);
      });

      // Pin indirizzo
      L.marker(center, {
        icon: L.divIcon({
          className: '',
          html: '<div style="width:16px;height:16px;border-radius:50%;background:#4F46E5;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>',
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        })
      }).addTo(map);

      // Marker impianti trovati
      payload.markers.forEach(m => {
        if (m.isArea) {
          L.circle([m.lat, m.lng], {
            radius: 150,
            color: m.color,
            weight: 1,
            dashArray: '3, 3',
            fillColor: m.color,
            fillOpacity: 0.1
          }).addTo(map);
        }
        const shapeStyle = m.kind === 'esistente'
          ? 'width:18px;height:18px;border-radius:3px;transform:rotate(45deg);'
          : 'width:20px;height:20px;border-radius:50%;';
        const innerRotate = m.kind === 'esistente' ? 'transform:rotate(-45deg);' : '';
        L.marker([m.lat, m.lng], {
          icon: L.divIcon({
            className: '',
            html: '<div style="' + shapeStyle + 'background:' + m.color + ';color:#fff;font-size:10px;font-weight:900;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,0.35);"><span style="' + innerRotate + '">' + m.num + '</span></div>',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
          })
        }).addTo(map);
      });

      map.fitBounds(circle.getBounds(), { padding: [26, 26] });
    })();
  </script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
