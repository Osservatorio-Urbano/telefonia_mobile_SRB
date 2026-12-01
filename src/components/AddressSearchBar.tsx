import React, { useEffect, useRef, useState } from 'react';
import {
  AddressSearchPoint,
  AddressSuggestion,
  ImpiantoEsistenteItem,
  SRBItem,
} from '../types';
import { searchReggioEmiliaAddress } from '../utils/geocoding';

export const RADIUS_PRESETS = [250, 500, 750, 1000, 1500] as const;

interface AddressSearchBarProps {
  addressPoint: AddressSearchPoint | null;
  defaultRadiusMeters?: number;
  onSelectAddress: (point: AddressSearchPoint | null) => void;
  onChangeRadius: (radiusMeters: number) => void;
  isPickingOnMap: boolean;
  onTogglePickOnMap: () => void;
  items: SRBItem[];
  impiantiEsistenti: ImpiantoEsistenteItem[];
  compact?: boolean;
}

export const AddressSearchBar: React.FC<AddressSearchBarProps> = ({
  addressPoint,
  defaultRadiusMeters = 500,
  onSelectAddress,
  onChangeRadius,
  isPickingOnMap,
  onTogglePickOnMap,
  items,
  impiantiEsistenti,
  compact = false,
}) => {
  const [query, setQuery] = useState<string>(addressPoint?.shortLabel || '');
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const skipNextSearchRef = useRef<boolean>(false);

  const currentRadius = addressPoint?.radiusMeters ?? defaultRadiusMeters;

  // Sincronizza l'input se l'indirizzo viene selezionato da click su mappa o azzerato
  useEffect(() => {
    if (addressPoint) {
      skipNextSearchRef.current = true;
      setQuery(addressPoint.shortLabel);
      setIsOpen(false);
    } else {
      setQuery('');
      setSuggestions([]);
      setSearchMessage(null);
    }
  }, [addressPoint?.id, addressPoint?.shortLabel]);

  // Chiudi dropdown al click esterno
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Ricerca debounced su Nominatim / Photon / dataset locali
  useEffect(() => {
    if (skipNextSearchRef.current) {
      skipNextSearchRef.current = false;
      return;
    }

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setSearchMessage(null);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsSearching(true);
      setSearchMessage(null);
      try {
        const res = await searchReggioEmiliaAddress(
          trimmed,
          items,
          impiantiEsistenti,
          controller.signal
        );
        setSuggestions(res);
        setActiveIndex(res.length > 0 ? 0 : -1);
        setIsOpen(true);
        if (res.length === 0) {
          setSearchMessage('Nessuna via trovata a Reggio Emilia. Prova a semplificare il nome o usa "Punto su mappa".');
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          setSearchMessage('Errore nella ricerca indirizzi. Puoi comunque selezionare un punto direttamente su mappa.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query, items, impiantiEsistenti]);

  const handleChooseSuggestion = (s: AddressSuggestion) => {
    skipNextSearchRef.current = true;
    setQuery(s.shortLabel);
    setIsOpen(false);
    setSuggestions([]);
    setSearchMessage(null);
    onSelectAddress({
      ...s,
      radiusMeters: currentRadius,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) {
      if (e.key === 'Enter' && query.trim().length >= 2) {
        e.preventDefault();
        // Forza ricerca immediata se premuto Invio
        searchReggioEmiliaAddress(query.trim(), items, impiantiEsistenti)
          .then(res => {
            if (res.length > 0) {
              handleChooseSuggestion(res[0]);
            } else {
              setIsOpen(true);
              setSearchMessage('Nessuna via trovata a Reggio Emilia. Usa "Punto su mappa" per scegliere la posizione.');
            }
          })
          .catch(() => {});
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prev => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prev => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = suggestions[activeIndex >= 0 ? activeIndex : 0];
      if (target) handleChooseSuggestion(target);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setSearchMessage(null);
    setIsOpen(false);
    onSelectAddress(null);
  };

  return (
    <div
      ref={containerRef}
      className={`rounded-2xl bg-white border shadow-card transition-all ${
        addressPoint
          ? 'border-indigo-300 ring-1 ring-indigo-100'
          : 'border-ink/8'
      } ${compact ? 'p-2.5' : 'p-3'}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-wider text-indigo-700">
          <i className="ph-bold ph-map-pin-area text-sm"></i>
          <span>Ricerca per Via / Raggio</span>
        </div>

        <button
          type="button"
          onClick={onTogglePickOnMap}
          className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-extrabold transition-all border ${
            isPickingOnMap
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs animate-pulse'
              : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
          }`}
          title="Clicca direttamente un punto o un'abitazione sulla mappa"
        >
          <i className="ph-bold ph-crosshair text-xs"></i>
          <span>{isPickingOnMap ? 'Clicca sulla mappa...' : 'Punto su mappa'}</span>
        </button>
      </div>

      {/* Input di ricerca indirizzo */}
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={e => {
            setQuery(e.target.value);
            if (!isOpen && e.target.value.trim().length >= 2) setIsOpen(true);
          }}
          onFocus={() => {
            if (suggestions.length > 0 || searchMessage) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Es. Via Emilia San Pietro 12, Via Fratelli Cervi..."
          className="w-full pl-8 pr-8 py-1.5 rounded-xl bg-surface-subtle border border-ink/12 text-xs font-semibold text-ink placeholder:text-ink-muted/65 focus:outline-none focus:ring-2 focus:ring-indigo-400/35 focus:border-indigo-500 transition-all"
        />

        <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-indigo-600 pointer-events-none">
          {isSearching ? (
            <div className="h-3.5 w-3.5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          ) : (
            <i className="ph-bold ph-magnifying-glass text-sm"></i>
          )}
        </div>

        {(query || addressPoint) && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink p-0.5"
            title="Cancella ricerca indirizzo"
          >
            <i className="ph-bold ph-x text-xs"></i>
          </button>
        )}

        {/* Autocomplete Dropdown */}
        {isOpen && (suggestions.length > 0 || searchMessage) && (
          <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-ink/12 shadow-float z-40 overflow-hidden max-h-60 overflow-y-auto custom-scrollbar">
            {suggestions.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleChooseSuggestion(s)}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`w-full text-left px-3 py-2 flex items-start gap-2 transition-colors border-b border-ink/5 last:border-b-0 ${
                  idx === activeIndex ? 'bg-indigo-50/90' : 'hover:bg-surface-subtle'
                }`}
              >
                <i
                  className={`ph-bold ${
                    s.source === 'dataset' ? 'ph-radio-button text-teal' : 'ph-map-pin text-indigo-600'
                  } text-sm mt-0.5 shrink-0`}
                ></i>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold text-ink truncate">
                    {s.shortLabel}
                  </div>
                  {s.subLabel && (
                    <div className="text-[10px] text-ink-muted truncate">
                      {s.subLabel}
                    </div>
                  )}
                </div>
              </button>
            ))}

            {searchMessage && (
              <div className="px-3 py-2.5 text-[11px] text-ink-muted leading-snug bg-surface-subtle">
                {searchMessage}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selettore Raggio Rapido */}
      <div className="mt-2 flex items-center justify-between gap-1.5 flex-wrap">
        <span className="text-[10px] font-extrabold uppercase text-ink-muted">
          Raggio:
        </span>
        <div className="flex items-center gap-1 flex-wrap">
          {RADIUS_PRESETS.map(r => {
            const isSelected = currentRadius === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => onChangeRadius(r)}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold transition-all ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-surface-subtle hover:bg-indigo-50 text-ink border border-ink/10'
                }`}
              >
                {r >= 1000 ? `${r / 1000} km` : `${r} m`}
              </button>
            );
          })}
        </div>
      </div>

      {isPickingOnMap && (
        <div className="mt-2 px-2.5 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-[10.5px] font-semibold text-indigo-900 flex items-center gap-1.5">
          <i className="ph-bold ph-cursor-click text-indigo-600 text-sm shrink-0"></i>
          <span>Clicca un punto qualsiasi sulla mappa per avviare il censimento nel raggio di {currentRadius} m.</span>
        </div>
      )}
    </div>
  );
};
