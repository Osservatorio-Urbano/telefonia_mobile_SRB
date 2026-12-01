import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import * as turf from '@turf/turf';
import {
  SRBItem,
  ImpiantoEsistenteItem,
  LayerVisibility,
  BaseMapId,
  KPIStats,
  ProgramYear,
  AddressSearchPoint,
} from '../types';
import { APP_CONFIG } from '../config';
import { renderProposalPopupHtml, renderExistingSitePopupHtml } from './ProposalPopupContent';
import { LegendPanel } from './LegendPanel';

interface MapViewProps {
  items: SRBItem[];
  filteredItems: SRBItem[];
  impiantiEsistenti?: ImpiantoEsistenteItem[];
  selectedItem: SRBItem | null;
  onSelectItem: (item: SRBItem | null) => void;
  selectedExistingSite?: ImpiantoEsistenteItem | null;
  onSelectExistingSite?: (site: ImpiantoEsistenteItem | null) => void;
  layers: LayerVisibility;
  onToggleLayer?: (key: keyof LayerVisibility) => void;
  ambitiGeo: GeoJSON.FeatureCollection | null;
  confineGeo: GeoJSON.FeatureCollection | null;
  bufferGeo: GeoJSON.FeatureCollection | null;
  activeAmbito: string;
  onSelectAmbito?: (ambito: string) => void;
  addressPoint?: AddressSearchPoint | null;
  isPickingOnMap?: boolean;
  onMapPickPoint?: (coords: [number, number]) => void;
  forceShowExistingSites?: boolean;
  className?: string;
  showQuickAmbitoBar?: boolean;
  stats?: KPIStats;
  selectedYear?: ProgramYear;
}

export const MapView: React.FC<MapViewProps> = ({
  items: _items,
  filteredItems,
  impiantiEsistenti = [],
  selectedItem,
  onSelectItem,
  selectedExistingSite = null,
  onSelectExistingSite,
  layers,
  onToggleLayer,
  ambitiGeo,
  confineGeo,
  bufferGeo,
  activeAmbito,
  onSelectAmbito,
  addressPoint = null,
  isPickingOnMap = false,
  onMapPickPoint,
  forceShowExistingSites = false,
  className = '',
  showQuickAmbitoBar = false,
  stats,
  selectedYear = APP_CONFIG.year
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // Layer groups refs
  const confineLayerRef = useRef<L.GeoJSON | null>(null);
  const ambitiLayerRef = useRef<L.GeoJSON | null>(null);
  const bufferLayerRef = useRef<L.GeoJSON | null>(null);
  const proximityLayerRef = useRef<L.LayerGroup | null>(null);
  const existingLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  // Map of markers by id_pubblico to open popup programmatically
  const markerObjectsRef = useRef<Map<string, L.Marker>>(new Map());
  const existingMarkerObjectsRef = useRef<Map<string, L.Marker>>(new Map());

  // Ref per callback pick-on-map sempre aggiornato
  const isPickingRef = useRef<boolean>(isPickingOnMap);
  const onMapPickRef = useRef<typeof onMapPickPoint>(onMapPickPoint);
  isPickingRef.current = isPickingOnMap;
  onMapPickRef.current = onMapPickPoint;

  const [currentBaseMap, setCurrentBaseMap] = useState<BaseMapId>(APP_CONFIG.defaultBaseMap);
  const [showBaseMapMenu, setShowBaseMapMenu] = useState(false);
  const [showLayersMenu, setShowLayersMenu] = useState(false);

  const handleResetCenter = () => {
    if (mapRef.current) {
      mapRef.current.flyTo(APP_CONFIG.mapCenter, APP_CONFIG.initialZoom, { duration: 1 });
    }
  };

  // 1. Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: APP_CONFIG.mapCenter,
      zoom: APP_CONFIG.initialZoom,
      minZoom: APP_CONFIG.minZoom,
      maxZoom: APP_CONFIG.maxZoom,
      zoomControl: false
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const baseMapConfig = APP_CONFIG.baseMaps.find(b => b.id === currentBaseMap) || APP_CONFIG.baseMaps[0];
    tileLayerRef.current = L.tileLayer(baseMapConfig.url, {
      attribution: baseMapConfig.attribution,
      maxZoom: 19
    }).addTo(map);

    proximityLayerRef.current = L.layerGroup().addTo(map);
    existingLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (isPickingRef.current && onMapPickRef.current) {
        onMapPickRef.current([e.latlng.lng, e.latlng.lat]);
      }
    });

    // Assicura il ricalcolo immediato delle dimensioni Leaflet
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    let resizeObserver: ResizeObserver | null = null;
    if (window.ResizeObserver && mapContainerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        map.invalidateSize();
      });
      resizeObserver.observe(mapContainerRef.current);
    }

    return () => {
      clearTimeout(timer);
      if (resizeObserver) resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // 2. Update Base Map Tile Layer
  useEffect(() => {
    if (!mapRef.current || !tileLayerRef.current) return;
    const base = APP_CONFIG.baseMaps.find(b => b.id === currentBaseMap) || APP_CONFIG.baseMaps[0];
    tileLayerRef.current.setUrl(base.url);
  }, [currentBaseMap]);

  // 3. Update Municipal Boundary Layer
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !confineGeo) return;

    if (confineLayerRef.current) {
      map.removeLayer(confineLayerRef.current);
      confineLayerRef.current = null;
    }

    if (layers.confineComunale) {
      confineLayerRef.current = L.geoJSON(confineGeo, {
        style: {
          color: '#1E293B',
          weight: 2,
          opacity: 0.85,
          fillColor: '#0E8C9B',
          fillOpacity: 0.02
        },
        interactive: false
      }).addTo(map);
    }
  }, [confineGeo, layers.confineComunale]);

  // 4. Update Ambiti Layer
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ambitiGeo) return;

    if (ambitiLayerRef.current) {
      map.removeLayer(ambitiLayerRef.current);
      ambitiLayerRef.current = null;
    }

    if (layers.ambiti) {
      ambitiLayerRef.current = L.geoJSON(ambitiGeo, {
        style: (feature) => {
          const ambLetter = feature?.properties?.lettera;
          const isSelected = activeAmbito !== 'TUTTI' && (activeAmbito === ambLetter || (activeAmbito === 'CENTRO STORICO' && ambLetter === 'CS'));
          return {
            color: feature?.properties?.color || '#0E8C9B',
            weight: isSelected ? 2.5 : 1.2,
            opacity: isSelected ? 0.9 : 0.45,
            fillColor: feature?.properties?.color || '#0E8C9B',
            fillOpacity: isSelected ? 0.12 : 0.04,
            dashArray: isSelected ? undefined : '3, 3'
          };
        },
        onEachFeature: (feature, layer) => {
          const p = feature.properties;
          layer.bindTooltip(`
            <div style="font-family: 'Plus Jakarta Sans', sans-serif; padding: 4px 6px;">
              <strong style="color: ${p.color};">${p.nome}</strong>
              <div style="font-size: 10px; color: #5A7079; margin-top: 2px;">
                ${p.quartieri?.slice(0, 4).join(', ')}${p.quartieri?.length > 4 ? '...' : ''}
              </div>
            </div>
          `, {
            sticky: true,
            className: 'srb-label-badge'
          });
        }
      }).addTo(map);
    }
  }, [ambitiGeo, layers.ambiti, activeAmbito]);

  // 5. Update Buffer Layer (Turf.js 150m)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !bufferGeo) return;

    if (bufferLayerRef.current) {
      map.removeLayer(bufferLayerRef.current);
      bufferLayerRef.current = null;
    }

    if (layers.buffer150m) {
      // Filter buffers based on active filters
      const allowedIds = new Set(filteredItems.map(i => i.id_pubblico));

      bufferLayerRef.current = L.geoJSON(bufferGeo, {
        filter: (feature) => {
          const id = feature?.properties?.id_pubblico;
          return allowedIds.has(id);
        },
        style: (feature) => {
          const isNuova = feature?.properties?.persistenza === 'nuova_area';
          return {
            color: isNuova ? '#BE185D' : '#086873',
            weight: 1.2,
            opacity: 0.8,
            fillColor: isNuova ? '#E91E63' : '#0E8C9B',
            fillOpacity: 0.15,
            dashArray: '3, 3'
          };
        },
        interactive: false
      }).addTo(map);
    }
  }, [bufferGeo, layers.buffer150m, filteredItems]);

  // 5b. Update Existing / Authorized Sites Layer (2027 draft & active proximity search)
  useEffect(() => {
    const map = mapRef.current;
    const group = existingLayerRef.current;
    if (!map || !group) return;

    group.clearLayers();
    existingMarkerObjectsRef.current.clear();

    const shouldRender = (layers.impiantiEsistenti || forceShowExistingSites) && impiantiEsistenti.length > 0;
    if (!shouldRender) return;

    impiantiEsistenti.forEach(site => {
      if (!forceShowExistingSites && activeAmbito !== 'TUTTI') {
        const amb = site.ambito;
        if (activeAmbito === 'CENTRO STORICO') {
          if (amb !== 'CENTRO STORICO' && amb !== 'CS') return;
        } else if (amb !== activeAmbito) {
          return;
        }
      }

      const [lng, lat] = site.coordinates;
      const statoLower = (site.stato_impianto || '').toLowerCase();
      const fill = statoLower.includes('dismesso')
        ? '#64748B'
        : statoLower.includes('corso') || statoLower.includes('non realizzato')
        ? '#D97706'
        : '#0F766E';

      const icon = L.divIcon({
        className: 'srb-existing-icon',
        html: `
          <div style="width: 11px; height: 11px; background: ${fill}; border: 1.5px solid #FFFFFF; border-radius: 2px; transform: rotate(45deg); box-shadow: 0 1px 3px rgba(0,0,0,0.3); cursor: pointer;"></div>
        `,
        iconSize: [11, 11],
        iconAnchor: [5.5, 5.5]
      });

      const formattedCode = APP_CONFIG.formatProposalCode(site.id_pubblico);
      const marker = L.marker([lat, lng], { icon, zIndexOffset: -200 })
        .bindPopup(renderExistingSitePopupHtml(site), { maxWidth: 310 })
        .on('click', () => {
          if (onSelectExistingSite) onSelectExistingSite(site);
        })
        .bindTooltip(`
          <div style="font-family: 'Plus Jakarta Sans', sans-serif; padding: 2px 4px; font-size: 10.5px;">
            <div style="font-weight: 900; color: ${fill};">${formattedCode} · Impianto Esistente</div>
            <div style="color: #132228; font-weight: 700;">${site.localita}</div>
            <div style="color: #5A7079; font-size: 9.5px;">${site.stato_impianto} · ${site.tecnologia}</div>
          </div>
        `, { direction: 'top', offset: [0, -8], opacity: 0.95 });

      group.addLayer(marker);
      existingMarkerObjectsRef.current.set(site.id_pubblico, marker);
    });
  }, [impiantiEsistenti, layers.impiantiEsistenti, forceShowExistingSites, activeAmbito]);

  // 5c. Update Address Search & Proximity Radius Overlay (Turf.js circle + N/E/S/O compass + home pin)
  useEffect(() => {
    const map = mapRef.current;
    const group = proximityLayerRef.current;
    if (!map || !group) return;

    group.clearLayers();
    if (!addressPoint) return;

    const [lng, lat] = addressPoint.coordinates;
    const radiusKm = addressPoint.radiusMeters / 1000;

    // Cerchio geografico esatto con Turf.js
    const circleFeat = turf.circle([lng, lat], radiusKm, { steps: 96, units: 'kilometers' });
    const circleLayer = L.geoJSON(circleFeat, {
      style: {
        color: '#4F46E5',
        weight: 2.2,
        opacity: 0.9,
        dashArray: '7, 5',
        fillColor: '#4F46E5',
        fillOpacity: 0.08,
      },
      interactive: false,
    });
    group.addLayer(circleLayer);

    // Assi cardinali N-S ed E-O con etichette direzionali
    const ptNorth = turf.destination([lng, lat], radiusKm, 0, { units: 'kilometers' }).geometry.coordinates;
    const ptEast = turf.destination([lng, lat], radiusKm, 90, { units: 'kilometers' }).geometry.coordinates;
    const ptSouth = turf.destination([lng, lat], radiusKm, 180, { units: 'kilometers' }).geometry.coordinates;
    const ptWest = turf.destination([lng, lat], radiusKm, -90, { units: 'kilometers' }).geometry.coordinates;

    const axisStyle: L.PolylineOptions = {
      color: '#4F46E5',
      weight: 1.2,
      opacity: 0.45,
      dashArray: '3, 5',
      interactive: false,
    };

    group.addLayer(
      L.polyline(
        [
          [ptSouth[1], ptSouth[0]],
          [ptNorth[1], ptNorth[0]],
        ],
        axisStyle
      )
    );
    group.addLayer(
      L.polyline(
        [
          [ptWest[1], ptWest[0]],
          [ptEast[1], ptEast[0]],
        ],
        axisStyle
      )
    );

    const compassMarkers: Array<[string, [number, number]]> = [
      ['N', [ptNorth[1], ptNorth[0]]],
      ['E', [ptEast[1], ptEast[0]]],
      ['S', [ptSouth[1], ptSouth[0]]],
      ['O', [ptWest[1], ptWest[0]]],
    ];

    compassMarkers.forEach(([dir, pos]) => {
      const badgeIcon = L.divIcon({
        className: 'srb-compass-badge',
        html: `<div style="width: 20px; height: 20px; border-radius: 9999px; background: #4F46E5; color: #FFFFFF; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 10px; font-weight: 900; display: flex; align-items: center; justify-content: center; border: 2px solid #FFFFFF; box-shadow: 0 2px 6px rgba(79,70,229,0.4);">${dir}</div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });
      group.addLayer(L.marker(pos, { icon: badgeIcon, interactive: false, zIndexOffset: 600 }));
    });

    // Pin distintivo dell'indirizzo / abitazione cercata
    const homeIcon = L.divIcon({
      className: 'srb-address-pin',
      html: `
        <div style="position: relative; width: 32px; height: 38px; display: flex; align-items: center; justify-content: center;">
          <svg width="32" height="38" viewBox="0 0 32 38" style="filter: drop-shadow(0 3px 6px rgba(49,46,129,0.45));">
            <path d="M16 2C8.8 2 3 7.8 3 15c0 9.5 13 21 13 21s13-11.5 13-21C29 7.8 23.2 2 16 2z" fill="#4F46E5" stroke="#FFFFFF" stroke-width="2.5" />
            <path d="M16 9.5l-6 5v5.5h4v-3.5h4V20h4v-5.5l-6-5z" fill="#FFFFFF" />
          </svg>
        </div>
      `,
      iconSize: [32, 38],
      iconAnchor: [16, 36],
    });

    const addressMarker = L.marker([lat, lng], { icon: homeIcon, zIndexOffset: 1000 })
      .bindPopup(
        `
        <div style="font-family: 'Plus Jakarta Sans', sans-serif; padding: 12px 14px; color: #132228;">
          <div style="font-size: 9px; font-weight: 900; text-transform: uppercase; color: #4F46E5; letter-spacing: 0.05em;">Indirizzo di Riferimento</div>
          <div style="font-size: 13px; font-weight: 800; margin-top: 2px;">${addressPoint.shortLabel}</div>
          <div style="font-size: 10.5px; color: #5A7079; margin-top: 3px;">
            Raggio di analisi: <strong style="color: #4F46E5;">${addressPoint.radiusMeters} m</strong> (N · E · S · O)
          </div>
          <div style="font-size: 9.5px; color: #5A7079; margin-top: 4px; border-top: 1px solid rgba(19,34,40,0.08); padding-top: 4px;">
            WGS84: ${lat.toFixed(5)}° N, ${lng.toFixed(5)}° E
          </div>
        </div>
      `,
        { maxWidth: 280 }
      )
      .bindTooltip(
        `<div style="font-family:'Plus Jakarta Sans',sans-serif; padding:2px 5px; font-size:10.5px;"><strong style="color:#4F46E5;">${addressPoint.shortLabel}</strong> · R = ${addressPoint.radiusMeters} m</div>`,
        { direction: 'top', offset: [0, -34] }
      );

    group.addLayer(addressMarker);

    const bounds = circleLayer.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 16 });
    }
  }, [addressPoint?.id, addressPoint?.radiusMeters, addressPoint?.coordinates?.[0], addressPoint?.coordinates?.[1]]);

  // 6. Update Markers (Search Areas & Point Sites)
  useEffect(() => {
    const map = mapRef.current;
    const group = markersLayerRef.current;
    if (!map || !group) return;

    group.clearLayers();
    markerObjectsRef.current.clear();

    filteredItems.forEach(item => {
      const isNuova = item.persistenza === 'nuova_area';
      const isSitoPuntuale = item.tipo === 'sito_puntuale';

      // Check visibility flags
      if (isSitoPuntuale && !layers.sitiPuntuali) return;
      if (!isSitoPuntuale && !layers.areeRicerca) return;

      const [lng, lat] = item.coordinates;

      const interventoConfig = APP_CONFIG.tipiIntervento[item.tipo_intervento] || APP_CONFIG.tipiIntervento.nuovo_impianto;
      const color = interventoConfig.color;
      const formattedCode = APP_CONFIG.formatProposalCode(item.id_pubblico);

      let shapeSvg = '';
      let iconAnchor: [number, number] = [11, 11];
      let iconSize: [number, number] = layers.etichette ? [110, 26] : [24, 24];

      if (isSitoPuntuale) {
        // Sito puntuale (Oggetto di istanza autorizzativa): Pin sagomato con colore del tipo di intervento
        iconAnchor = [12, 24];
        iconSize = layers.etichette ? [115, 28] : [24, 28];
        shapeSvg = `
          <svg width="24" height="26" viewBox="0 0 24 26" style="filter: drop-shadow(0 2px 5px rgba(0,0,0,0.35));">
            <path d="M12 2C8 2 4.5 5.5 4.5 9.5c0 6 7.5 14.5 7.5 14.5s7.5-8.5 7.5-14.5C19.5 5.5 16 2 12 2z" fill="${color}" stroke="#FFFFFF" stroke-width="2" />
            <circle cx="12" cy="9.5" r="3.5" fill="#FFFFFF" />
          </svg>
        `;
      } else if (isNuova) {
        // Nuova proposta: CERCHIO (secondo la tematizzazione ufficiale del Comune)
        shapeSvg = `
          <svg width="22" height="22" viewBox="0 0 24 24" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));">
            <circle cx="12" cy="12" r="9.5" fill="${color}" stroke="#FFFFFF" stroke-width="2.5" />
          </svg>
        `;
      } else {
        // Già nel piano precedente: TRIANGOLO (secondo la tematizzazione ufficiale del Comune)
        shapeSvg = `
          <svg width="22" height="22" viewBox="0 0 24 24" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));">
            <polygon points="12,2.5 22.5,21.5 1.5,21.5" fill="${color}" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round" />
          </svg>
        `;
      }

      const icon = L.divIcon({
        className: 'srb-symbol-icon-container',
        html: `
          <div class="srb-symbol-node flex items-center group cursor-pointer" title="${formattedCode} - ${item.localita} (${interventoConfig.label})">
            <div class="srb-shape-wrap flex items-center justify-center shrink-0">
              ${shapeSvg}
            </div>
            ${layers.etichette ? `
              <span class="srb-symbol-label ml-1 text-[11px] font-black text-ink bg-white/95 px-1.5 py-0.5 rounded shadow-xs border border-ink/15 whitespace-nowrap tracking-tight transition-transform group-hover:scale-105">
                ${formattedCode}
              </span>
            ` : ''}
          </div>
        `,
        iconSize: iconSize,
        iconAnchor: iconAnchor
      });

      const marker = L.marker([lat, lng], { icon })
        .bindPopup(renderProposalPopupHtml(item), { maxWidth: 320 })
        .on('click', () => {
          onSelectItem(item);
        });

      // Hover tooltip for clean, instant readability
      marker.bindTooltip(`
        <div style="font-family: 'Plus Jakarta Sans', sans-serif; padding: 2px 4px; font-size: 11px;">
          <div style="font-weight: 900; color: ${color};">
            ${formattedCode} · ${interventoConfig.label}
          </div>
          <div style="color: #132228; font-weight: 700; margin-top: 2px;">
            ${item.localita}
          </div>
          <div style="color: #5A7079; font-size: 10px; margin-top: 1px;">
            ${isNuova ? 'Nuova proposta (NO)' : isSitoPuntuale ? 'Sito puntuale (Istanza)' : 'Già nel piano precedente (SI)'} · Ambito ${item.ambito}
          </div>
        </div>
      `, {
        direction: 'top',
        offset: isSitoPuntuale ? [0, -26] : [0, -12],
        opacity: 0.95
      });

      group.addLayer(marker);
      markerObjectsRef.current.set(item.id_pubblico, marker);
    });
  }, [filteredItems, layers.sitiPuntuali, layers.areeRicerca, layers.etichette]);

  // 7. Focus on Selected Item
  useEffect(() => {
    if (!selectedItem || !mapRef.current) return;
    const [lng, lat] = selectedItem.coordinates;
    const map = mapRef.current;

    map.flyTo([lat, lng], Math.max(map.getZoom(), 15), {
      duration: 1.2
    });

    const marker = markerObjectsRef.current.get(selectedItem.id_pubblico);
    if (marker) {
      setTimeout(() => {
        marker.openPopup();
      }, 600);
    }
  }, [selectedItem]);

  // 7b. Focus on Selected Existing Site
  useEffect(() => {
    if (!selectedExistingSite || !mapRef.current) return;
    const [lng, lat] = selectedExistingSite.coordinates;
    const map = mapRef.current;

    map.flyTo([lat, lng], Math.max(map.getZoom(), 16), {
      duration: 1.0
    });

    const marker = existingMarkerObjectsRef.current.get(selectedExistingSite.id_pubblico);
    if (marker) {
      setTimeout(() => {
        marker.openPopup();
      }, 450);
    }
  }, [selectedExistingSite]);

  // 7c. Update crosshair cursor when picking a point on map
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;
    container.style.cursor = isPickingOnMap ? 'crosshair' : '';
    return () => {
      container.style.cursor = '';
    };
  }, [isPickingOnMap]);

  // 8. Focus when Ambito filter changes
  useEffect(() => {
    if (!mapRef.current || !ambitiGeo || activeAmbito === 'TUTTI') return;

    const targetFeat = ambitiGeo.features.find((f: any) => {
      const l = f.properties.lettera;
      return l === activeAmbito || (activeAmbito === 'CENTRO STORICO' && l === 'CS');
    });

    if (targetFeat) {
      const bbox = L.geoJSON(targetFeat).getBounds();
      mapRef.current.fitBounds(bbox, { padding: [40, 40], maxZoom: 14 });
    }
  }, [activeAmbito, ambitiGeo]);

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      {/* Map Canvas */}
      <div ref={mapContainerRef} className="absolute inset-0 z-0" />

      {/* Pick-on-map floating hint */}
      {isPickingOnMap && (
        <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
          <div className="px-3.5 py-1.5 rounded-full bg-indigo-600 text-white text-xs font-extrabold shadow-float flex items-center gap-2 border border-white/25 whitespace-nowrap">
            <i className="ph-bold ph-crosshair text-sm animate-pulse"></i>
            <span>Clicca sulla mappa per posizionare l’abitazione / indirizzo</span>
          </div>
        </div>
      )}

      {/* Quick Ambito Bar floating on top */}
      {showQuickAmbitoBar && onSelectAmbito && (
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
      )}

      {/* Top Right Floating Controls (Livelli & Legenda + Centra) */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
        {onToggleLayer && (
          <div className="relative">
            <button
              onClick={() => setShowLayersMenu(!showLayersMenu)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-md shadow-card border text-xs font-bold transition-all ${
                showLayersMenu
                  ? 'bg-teal text-white border-teal shadow-md'
                  : 'bg-white/95 text-ink border-ink/8 hover:bg-surface-hover'
              }`}
              title="Gestisci visibilità livelli cartografici e consulta la legenda"
            >
              <i className="ph-bold ph-faders text-sm text-teal"></i>
              <span className="hidden sm:inline">Livelli & Legenda</span>
            </button>

            {showLayersMenu && (
              <div className="absolute right-0 top-10 w-72 max-h-[80vh] overflow-y-auto custom-scrollbar z-30 shadow-float rounded-2xl animate-fadeIn">
                <LegendPanel layers={layers} onToggleLayer={onToggleLayer} stats={stats} selectedYear={selectedYear} />
              </div>
            )}
          </div>
        )}

        <button
          onClick={handleResetCenter}
          className="flex items-center justify-center h-8 w-8 rounded-full bg-white/95 backdrop-blur-md shadow-card border border-ink/8 text-ink hover:text-teal hover:bg-surface-hover transition-all"
          title="Centra territorio comunale di Reggio Emilia"
        >
          <i className="ph-bold ph-arrows-out-cardinal text-sm"></i>
        </button>
      </div>

      {/* Base Map Switcher Control (Bottom-left floating pill) */}
      <div className="absolute bottom-4 left-4 z-20">
        <div className="relative">
          <button
            onClick={() => setShowBaseMapMenu(!showBaseMapMenu)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md shadow-card border border-ink/8 text-ink text-xs font-bold hover:bg-surface-hover transition-all"
            title="Cambia mappa di base"
          >
            <i className="ph-bold ph-stack text-teal text-sm"></i>
            <span className="hidden sm:inline">Mappa:</span>
            <span className="text-teal font-extrabold capitalize">{currentBaseMap}</span>
          </button>

          {showBaseMapMenu && (
            <div className="absolute bottom-10 left-0 mb-1 w-52 p-1.5 rounded-2xl bg-white shadow-float border border-ink/10 flex flex-col gap-1 z-30">
              <div className="px-2 py-1 text-[10px] font-black uppercase text-ink-muted border-b border-ink/8">
                Stile Cartografia
              </div>
              {APP_CONFIG.baseMaps.map(b => (
                <button
                  key={b.id}
                  onClick={() => {
                    setCurrentBaseMap(b.id);
                    setShowBaseMapMenu(false);
                  }}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-bold text-left transition-all ${
                    currentBaseMap === b.id
                      ? 'bg-teal-surface text-teal'
                      : 'text-ink hover:bg-surface-subtle'
                  }`}
                >
                  <span>{b.name}</span>
                  {currentBaseMap === b.id && <i className="ph-bold ph-check text-xs"></i>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
