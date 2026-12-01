# 📡 REGGIO EMILIA · PROGRAMMA STAZIONI RADIO BASE 2026
## Web Application Cartografica Istituzionale

WebGIS interattivo istituzionale sviluppato per il **Comune di Reggio Emilia** in conformità al **Regolamento Comunale per l'installazione e l'esercizio degli impianti di telecomunicazione per telefonia mobile** (Delibera C.C. n. 131 del 10/07/2023, art. 10) e alla disciplina del **Programma Annuale 2026**.

Il progetto riprende fedelmente la struttura, la filosofia grafica e il design system del progetto **CONTROL ROOM PNRR** del Comune di Reggio Emilia.

---

## 🌟 Architettura e Caratteristiche

1. **Quadro di Piano (Tavola Digitale 70/30)**:
   - 70% Cartografia interattiva basata su tessere **CARTO Positron**, con selettore per CARTO Voyager, Dark Matter e Satellite Esri.
   - 30% Pannello Informativo laterale con KPI sintetici, legenda tematica, selettore rapido degli Ambiti e dettaglio dell'elemento selezionato.

2. **Analisi Territoriale (Mappa, Filtri & Tabella Sincronizzata)**:
   - Filtro territoriale per Ambito (**A, B, C, D, E, F, G, H, CENTRO STORICO**).
   - Filtro per Tipologia (**Area di Ricerca** vs **Sito Puntuale**).
   - Filtro temporale per Stato (**Nuova area 2026**, **Già presente nel 2025**, **Sito puntuale oggetto di istanza**).
   - Ricerca testuale istantanea per codice pubblico (`RE26-xxx`) e per toponimo/località.
   - Tabella interattiva bidirezionale: click sulla riga per centrare e aprire il popup sulla mappa, click sul marker per evidenziare la riga corrispondente.
   - Export dati sanitizzati in formato **CSV** e **GeoJSON pubblico**.

3. **Informazioni & Riferimenti Normativi**:
   - Citazione della fonte: *Comune di Reggio Emilia · Programma Annuale delle Installazioni Fisse per la Telefonia Mobile 2026*.
   - Riferimento normativo: Deliberazione C.C. n. 131/2023, art. 10.
   - Metodo di rilevamento e precisione: *Posizione ricostruita da cartografia pubblicata*.
   - Definizione dell'Area di Ricerca: **Raggio 150 metri (Diametro 300 metri)** calcolato geograficamente con Turf.js. Avvertenza sulla natura pianificatoria e non di campo elettromagnetico.
   - Garanzia di riservatezza commerciale: dataset frontend 100% sanitizzato (nessun nome operatore/gestore pubblicato).

4. **Evoluzione Pluriennale ("Confronta Programmi")**:
   - Architettura dati predisposta per il monitoraggio temporale multianno (2025, 2026, 2027+).
   - Modale di confronto delle variazioni territoriali (nuove aree, conferme, disaccorpamenti).

---

## 🛠️ Stack Tecnologico

- **React 18** + **TypeScript** + **Vite 6**
- **Leaflet 1.9** + **CARTO Basemaps**
- **Turf.js 7**: calcolo geografico dei buffer di 150 metri
- **Tailwind CSS 3**: Design system istituzionale del Comune di Reggio Emilia
- **Phosphor Icons Web**: Iconografia istituzionale

---

## 📂 Struttura Dataset Pubblici Sanitizzati

I dataset sono archiviati in `/public/data/` e completamente anonimizzati (nessun nome né codice operatore):
- `aree_ricerca_2026.geojson`: 97 aree di ricerca del Programma Annuale 2026 (8 novità 2026 + 89 confermate dal 2025).
- `siti_puntuali_2026.geojson`: 11 siti puntuali oggetto di istanza autorizzativa (2026).
- `aree_ricerca_2027_bozza.geojson`: 41 aree di ricerca preliminari del Programma 2027 (bozza da 2 piani gestori acquisiti: 5 novità 2027 + 36 confermate).
- `siti_puntuali_2027_bozza.geojson`: contenitore predisposto per eventuali istanze puntuali 2027.
- `impianti_esistenti_2027_bozza.geojson`: 141 impianti esistenti/autorizzati censiti nella bozza 2027 (layer attivabile da legenda).
- `ambiti.geojson`: 9 ambiti territoriali (A–H e Centro Storico).
- `confine_comune.geojson`: perimetro amministrativo del Comune di Reggio Emilia.

---

## 💻 Avvio, Build e Pubblicazione GitHub Pages

```bash
# Avvio in modalità sviluppo
npm run dev

# Compilazione di produzione in /docs (pronta per GitHub Pages)
npm run build

# Anteprima build
npm run preview
```

Su GitHub abilitare **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `/docs`**.
