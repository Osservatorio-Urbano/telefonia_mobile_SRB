import fs from 'fs';
import * as turf from '@turf/turf';

// Ambiti GeoJSON for spatial validation and centroid lookup
const ambitiGeo = JSON.parse(fs.readFileSync('public/data/ambiti.geojson', 'utf8'));

// 1. LE 8 NUOVE AREE DI RICERCA 2026 (fucsia nella tavola ufficiale)
const nuoveAree = [
  {
    id_pubblico: "RE26-N01",
    ambito: "A",
    localita: "Roncocesi - Asse Autostrada A1 / Via Carlo Marx",
    lng: 10.5752,
    lat: 44.7397,
    note: "Nuova area di ricerca introdotta nel Programma 2026"
  },
  {
    id_pubblico: "RE26-N02",
    ambito: "C",
    localita: "Codemondo - SP28 Via Teggi",
    lng: 10.5408,
    lat: 44.6853,
    note: "Nuova area di ricerca introdotta nel Programma 2026"
  },
  {
    id_pubblico: "RE26-N03",
    ambito: "C",
    localita: "Rivalta - Via San Rigo / SS63 del Valico del Cerreto",
    lng: 10.5824,
    lat: 44.6632,
    note: "Nuova area di ricerca introdotta nel Programma 2026"
  },
  {
    id_pubblico: "RE26-N04",
    ambito: "D",
    localita: "Buon Pastore - Viale Umberto I / Parco del Crostolo",
    lng: 10.6245,
    lat: 44.6855,
    note: "Nuova area di ricerca introdotta nel Programma 2026"
  },
  {
    id_pubblico: "RE26-N05",
    ambito: "F",
    localita: "Gavasseto - La Giarola / SP66 Via Comparoni",
    lng: 10.6690,
    lat: 44.6468,
    note: "Nuova area di ricerca introdotta nel Programma 2026"
  },
  {
    id_pubblico: "RE26-N06",
    ambito: "G",
    localita: "Pratofontana - Stazione Ferroviaria / Via Spagni",
    lng: 10.6622,
    lat: 44.7409,
    note: "Nuova area di ricerca introdotta nel Programma 2026"
  },
  {
    id_pubblico: "RE26-N07",
    ambito: "G",
    localita: "Mancasale Est - Via Gramsci / Ristorante Pizzeria",
    lng: 10.6485,
    lat: 44.7335,
    note: "Nuova area di ricerca introdotta nel Programma 2026"
  },
  {
    id_pubblico: "RE26-N08",
    ambito: "G",
    localita: "Massenzatico Sud - Via Wolfgang Amadeus Mozart",
    lng: 10.6865,
    lat: 44.7300,
    note: "Nuova area di ricerca introdotta nel Programma 2026"
  }
];

// 2. GLI 11 SITI PUNTUALI OGGETTO DI ISTANZA NEL CORSO DEL 2025 (azzurro nella tavola ufficiale)
// "Sono altresì indicati in azzurro gli 11 siti puntuali (già previsti nelle aree di ricerca 2025)
// che nel corso del 2025 sono stati oggetto di istanza per l'autorizzazione per nuovo insediamento
// (i relativi procedimenti sono tutt'ora in itinere a parte uno che si è concluso positivamente)."
const sitiPuntuali = [
  {
    id_pubblico: "RE26-S01",
    ambito: "B",
    localita: "Pieve Modolena - Viale Martiri di Piazza Tien An Men / Parco Meridiana",
    lng: 10.5920,
    lat: 44.7088,
    procedimento: "In itinere"
  },
  {
    id_pubblico: "RE26-S02",
    ambito: "B",
    localita: "Regina Pacis - Via Gorizia / Campo Sportivo Gino Lari-Davide Rabotti",
    lng: 10.6085,
    lat: 44.6902,
    procedimento: "In itinere"
  },
  {
    id_pubblico: "RE26-S03",
    ambito: "C",
    localita: "San Rigo - Scuole Ghiarda / Via San Rigo",
    lng: 10.5695,
    lat: 44.6645,
    procedimento: "Concluso con autorizzazione",
    note: "Corrisponde al sito puntuale sottostante il contrassegno n. 73 richiamato nel testo ufficiale della Relazione Tecnica"
  },
  {
    id_pubblico: "RE26-S04",
    ambito: "D",
    localita: "Crocetta Ovest - Via Fratelli Rosselli / Parco I Platani",
    lng: 10.6128,
    lat: 44.6860,
    procedimento: "In itinere"
  },
  {
    id_pubblico: "RE26-S05",
    ambito: "D",
    localita: "Crocetta - Viale Umberto I / Via Monte Cavalbiano (SS63)",
    lng: 10.6225,
    lat: 44.6830,
    procedimento: "In itinere"
  },
  {
    id_pubblico: "RE26-S06",
    ambito: "D",
    localita: "Rosta Nuova - Viale Risorgimento / Arcisp. Santa Maria Nuova",
    lng: 10.6360,
    lat: 44.6835,
    procedimento: "In itinere"
  },
  {
    id_pubblico: "RE26-S07",
    ambito: "D",
    localita: "San Pellegrino - Viale Lelio Basso / Torrente Crostolo",
    lng: 10.6210,
    lat: 44.6730,
    procedimento: "In itinere"
  },
  {
    id_pubblico: "RE26-S08",
    ambito: "D",
    localita: "Buco del Signore - Via Danubio / Asse Tangenziale Sud SS722 var",
    lng: 10.6385,
    lat: 44.6655,
    procedimento: "In itinere"
  },
  {
    id_pubblico: "RE26-S09",
    ambito: "E",
    localita: "Ospizio - Via Emilia all'Ospizio / Polo Commerciale Mirabello",
    lng: 10.6480,
    lat: 44.6895,
    procedimento: "In itinere"
  },
  {
    id_pubblico: "RE26-S10",
    ambito: "E",
    localita: "San Maurizio Est - Via Emilia Est / Polo Alberghiero SS9",
    lng: 10.6780,
    lat: 44.6730,
    procedimento: "In itinere"
  },
  {
    id_pubblico: "RE26-S11",
    ambito: "F",
    localita: "Gavasseto - Via Ezio Comparoni / Centro Florovivaistico",
    lng: 10.6675,
    lat: 44.6465,
    procedimento: "In itinere"
  }
];

// 3. LE 89 AREE DI RICERCA GIÀ PRESENTI DAL PROGRAMMA 2025 (grigio scuro nella tavola ufficiale)
// Riconciliate e georeferenziate dai 9 ambiti della cartografia ufficiale
const areeGiaPresentiRaw = [
  // Ambito A (Ovest Nord) - Cadè, Gaida, Roncocesi, Cavazzoli, Cella
  { id: "RE26-001", amb: "A", loc: "Gaida Centro - Via Emilia Ovest (SS9) / Via Casel di Ferro", lng: 10.5185, lat: 44.7212 },
  { id: "RE26-002", amb: "A", loc: "Cadè Ovest - Via Emilia Ovest (SS9) / Via Nuova", lng: 10.5312, lat: 44.7174 },
  { id: "RE26-003", amb: "A", loc: "Cadè Est - Via Emilia Ovest / Via Reggiolo", lng: 10.5420, lat: 44.7145 },
  { id: "RE26-004", amb: "A", loc: "Cella Centro - Via Cella all'Oldo / Parrocchia di Cella", lng: 10.5658, lat: 44.7078 },
  { id: "RE26-005", amb: "A", loc: "Roncocesi - Asse Autostradale A1 / Via San Pier Damiani", lng: 10.5815, lat: 44.7350 },
  { id: "RE26-006", amb: "A", loc: "Cavazzoli - Via Giovanni Rinaldi / Via Cavazzoli", lng: 10.5985, lat: 44.7095 },
  { id: "RE26-007", amb: "A", loc: "Cavazzoli Nord - Asse Tangenziale / Via Bassetta", lng: 10.5890, lat: 44.7160 },

  // Ambito B (Ovest) - Pieve Modolena, Carrozzone, Regina Pacis, Orologio, Roncina
  { id: "RE26-008", amb: "B", loc: "Pieve Modolena - Via Fratelli Cervi / Via Martiri di Tien An Men", lng: 10.5875, lat: 44.7075 },
  { id: "RE26-009", amb: "B", loc: "Pieve Modolena Sud - Via Chopin / Quartiere Bell'Albero Premuda", lng: 10.5820, lat: 44.6980 },
  { id: "RE26-010", amb: "B", loc: "Carrozzone - Via Fratelli Cervi / Viale Regina Pacis", lng: 10.6015, lat: 44.7020 },
  { id: "RE26-011", amb: "B", loc: "Carrozzone Sud - Via Pietro Mascagni / Parco Nilde Iotti", lng: 10.5990, lat: 44.6955 },
  { id: "RE26-012", amb: "B", loc: "Orologio - Via Guernica / Via Orologio", lng: 10.6045, lat: 44.6925 },
  { id: "RE26-013", amb: "B", loc: "Regina Pacis - Via Galliano / Via Gorizia", lng: 10.6110, lat: 44.6910 },
  { id: "RE26-014", amb: "B", loc: "Roncina - Via Alessandro Volta / Asse Frazione", lng: 10.5880, lat: 44.6850 },
  { id: "RE26-015", amb: "B", loc: "San Zenone Ovest - Via Zanichelli / Parco", lng: 10.6120, lat: 44.6865 },
  { id: "RE26-016", amb: "B", loc: "Santo Stefano Fuori le Mura - Viale Timavo / Via Magenta", lng: 10.6185, lat: 44.6960 },
  { id: "RE26-017", amb: "B", loc: "Pieve Modolena Nord - Zona Industriale Villaggio Crostolo", lng: 10.5950, lat: 44.7130 },

  // Ambito C (Sud-Ovest) - Rivalta, San Bartolomeo, Codemondo, Canali, Coviolo, Fogliano
  { id: "RE26-018", amb: "C", loc: "Codemondo - SP28 Via del Quaresimo", lng: 10.5480, lat: 44.6810 },
  { id: "RE26-019", amb: "C", loc: "San Bartolomeo - Via Dante Freddi / Centro", lng: 10.5350, lat: 44.6590 },
  { id: "RE26-020", amb: "C", loc: "San Bartolomeo Est - Via Tirabassi / Ghiarda", lng: 10.5520, lat: 44.6540 },
  { id: "RE26-021", amb: "C", loc: "Ghiarda - Via Ghiarda / Scuole Elementari", lng: 10.5665, lat: 44.6520 },
  { id: "RE26-022", amb: "C", loc: "San Rigo - Via San Rigo / Via Ruozzi", lng: 10.5730, lat: 44.6610 },
  { id: "RE26-023", amb: "C", loc: "Coviolo - Via Fratelli Rosselli / Cimitero Nuovo", lng: 10.5920, lat: 44.6750 },
  { id: "RE26-024", amb: "C", loc: "Coviolo Sud - Parco Villa Levi / Università", lng: 10.5840, lat: 44.6710 },
  { id: "RE26-025", amb: "C", loc: "Rivalta Centro - Piazza Martiri della Bettola / Palazzo Ducale", lng: 10.5910, lat: 44.6595 },
  { id: "RE26-026", amb: "C", loc: "Rivalta Sud - SS63 del Cerreto / Trattoria Ca' Longa", lng: 10.5850, lat: 44.6490 },
  { id: "RE26-027", amb: "C", loc: "Canali Ovest - Viale Piero Fornaciari / Polo Tecnico", lng: 10.6060, lat: 44.6630 },
  { id: "RE26-028", amb: "C", loc: "Canali Centro - Via Tassoni / Via San Marco", lng: 10.6135, lat: 44.6560 },
  { id: "RE26-029", amb: "C", loc: "Canali Est - Via Casello Veneri / Asse Collinare", lng: 10.6240, lat: 44.6480 },
  { id: "RE26-030", amb: "C", loc: "Fogliano - Via Fogliano / Centro Frazione", lng: 10.6380, lat: 44.6410 },

  // Ambito D (Sud) - Buon Pastore, Crocetta, San Pellegrino, Belvedere, Rosta Nuova, Baragalla, Buco del Signore
  { id: "RE26-031", amb: "D", loc: "Buon Pastore - Via Cecati / Cimitero Monumentale", lng: 10.6220, lat: 44.6915 },
  { id: "RE26-032", amb: "D", loc: "Buon Pastore Sud - Viale Umberto I / Via Beretti", lng: 10.6235, lat: 44.6880 },
  { id: "RE26-033", amb: "D", loc: "Crocetta - Viale Montegrappa / Piazzale Fiume", lng: 10.6280, lat: 44.6865 },
  { id: "RE26-034", amb: "D", loc: "Migliolungo - Via della Canalina / Parco Crostolo", lng: 10.6160, lat: 44.6815 },
  { id: "RE26-035", amb: "D", loc: "Belvedere - Via Vittorio Alfieri / Via Canalina", lng: 10.6130, lat: 44.6750 },
  { id: "RE26-036", amb: "D", loc: "Baragalla - Via Guittone d'Arezzo / Polo Ipercoop", lng: 10.6020, lat: 44.6690 },
  { id: "RE26-037", amb: "D", loc: "Baragalla Est - Via Inghilterra / Asse Tangenziale SS722", lng: 10.6090, lat: 44.6660 },
  { id: "RE26-038", amb: "D", loc: "San Pellegrino - Viale Umberto I / Ponte di San Pellegrino", lng: 10.6250, lat: 44.6770 },
  { id: "RE26-039", amb: "D", loc: "San Pellegrino Sud - Via Ernesto Che Guevara / Parco Baldoni", lng: 10.6285, lat: 44.6720 },
  { id: "RE26-040", amb: "D", loc: "Rosta Nuova - Parco Noce Nero / Via Petrarca", lng: 10.6380, lat: 44.6820 },
  { id: "RE26-041", amb: "D", loc: "Pappagnocca - Via Martiri di Cervarolo / Viale Risorgimento", lng: 10.6350, lat: 44.6765 },
  { id: "RE26-042", amb: "D", loc: "Buco del Signore - Via Daniele da Torricella / Parco Acque Chiare", lng: 10.6435, lat: 44.6710 },
  { id: "RE26-043", amb: "D", loc: "Bazzarola Alta - Tangenziale Sud SS722 / Casa Circondariale", lng: 10.6350, lat: 44.6610 },
  { id: "RE26-044", amb: "D", loc: "Due Maestà - Via Monti / SP467R", lng: 10.6450, lat: 44.6530 },

  // Ambito E (Est) - Ospizio, Mirabello, San Maurizio, Villaggio Stranieri, San Lazzaro
  { id: "RE26-045", amb: "E", loc: "Mirabello - Stadio Mirabello / Viale Piave", lng: 10.6375, lat: 44.6935 },
  { id: "RE26-046", amb: "E", loc: "Ospizio Nord - Via Emilia Ospizio / Polo Artigianale", lng: 10.6450, lat: 44.6920 },
  { id: "RE26-047", amb: "E", loc: "Ospizio Sud - Via Papa Giovanni XXIII / Piscina Comunale", lng: 10.6420, lat: 44.6870 },
  { id: "RE26-048", amb: "E", loc: "Villaggio Stranieri - Via Olinto Pincelli / Parco dell'Acqua", lng: 10.6465, lat: 44.6800 },
  { id: "RE26-049", amb: "E", loc: "San Lazzaro - Padiglione Livi / Campus Universitario San Lazzaro", lng: 10.6550, lat: 44.6860 },
  { id: "RE26-050", amb: "E", loc: "San Lazzaro Est - Parco Campo di Marte / Asse Ferroviario", lng: 10.6590, lat: 44.6890 },
  { id: "RE26-051", amb: "E", loc: "San Maurizio - Via Emilia Est (SS9) / Parco del Mauriziano", lng: 10.6690, lat: 44.6815 },
  { id: "RE26-052", amb: "E", loc: "San Maurizio Ovest - Via Gattalupa / Cavo Ariolo", lng: 10.6620, lat: 44.6750 },
  { id: "RE26-053", amb: "E", loc: "Villa Curta - Asse Tangenziale Nord / SP722", lng: 10.6720, lat: 44.6920 },
  { id: "RE26-054", amb: "E", loc: "Zona Industriale Bazzarola - Via Ruini / Via Gattalupa", lng: 10.6550, lat: 44.6680 },

  // Ambito F (Sud-Est) - Bagno, Marmirolo, Roncadella, Gavasseto, Masone, Corticella, Castellazzo, Sabbione
  { id: "RE26-055", amb: "F", loc: "Roncadella - Via Madonna Caraffa / Via Manzotti", lng: 10.6780, lat: 44.6610 },
  { id: "RE26-056", amb: "F", loc: "Masone - Via Emilia Est (SS9) / Asse Centrale Frazione", lng: 10.6960, lat: 44.6710 },
  { id: "RE26-057", amb: "F", loc: "Marmirolo - Via Umberto Cantù / Centro", lng: 10.7020, lat: 44.6560 },
  { id: "RE26-058", amb: "F", loc: "Bagno - Via Emilia Est (SS9) / Chiesa di San Michele", lng: 10.7220, lat: 44.6610 },
  { id: "RE26-059", amb: "F", loc: "Bagno Sud - SP52 Via Bagno / Case Manzotti", lng: 10.7260, lat: 44.6510 },
  { id: "RE26-060", amb: "F", loc: "Corticella - SP52 / Zimella", lng: 10.7380, lat: 44.6360 },
  { id: "RE26-061", amb: "F", loc: "Castellazzo - Via Tresinaro / Frazione Nord", lng: 10.7180, lat: 44.6850 },
  { id: "RE26-062", amb: "F", loc: "Sabbione - Piazza di Sabbione / SP66", lng: 10.6860, lat: 44.6440 },
  { id: "RE26-063", amb: "F", loc: "Gavasseto Nord - Via Gattalupa / Frazione", lng: 10.6720, lat: 44.6530 },

  // Ambito G (Nord-Est) - Sesso, Massenzatico, Mancasale Est, Pratofontana, Gavassa
  { id: "RE26-064", amb: "G", loc: "Botteghino di Sesso - Via Sesso / Castello di Vialato", lng: 10.6120, lat: 44.7580 },
  { id: "RE26-065", amb: "G", loc: "Sesso Centro - Via Enrico Fermi / SP63", lng: 10.6180, lat: 44.7380 },
  { id: "RE26-066", amb: "G", loc: "Sesso Est - Asse Autostrada A1 / Case Canasta", lng: 10.6270, lat: 44.7330 },
  { id: "RE26-067", amb: "G", loc: "Massenzatico Centro - Via Beethoven / Centro Frazione", lng: 10.6890, lat: 44.7360 },
  { id: "RE26-068", amb: "G", loc: "Massenzatico Nord - Case Codeluppi / Asse Rurale", lng: 10.7020, lat: 44.7450 },
  { id: "RE26-069", amb: "G", loc: "Pratofontana - Castello di Pratofontana / Via Spagni", lng: 10.6690, lat: 44.7430 },
  { id: "RE26-070", amb: "G", loc: "Gavassa Ovest - Via Lenin / Asse Centrale", lng: 10.6740, lat: 44.7080 },
  { id: "RE26-071", amb: "G", loc: "Gavassa Est - Via Alexander Fleming / Frazione", lng: 10.6860, lat: 44.7050 },
  { id: "RE26-072", amb: "G", loc: "Chionso - Asse Autostrada A1 / Via Morandi", lng: 10.6580, lat: 44.7170 },

  // Ambito H (Nord) - Tribunale, Santa Croce, Gardenia, Mancasale Nord, Reggiane
  { id: "RE26-073", amb: "H", loc: "Mancasale Parco Industriale - Via Nanetti / Via Lama", lng: 10.6380, lat: 44.7350 },
  { id: "RE26-074", amb: "H", loc: "Mancasale Sud - Via dei Trattati di Roma / Casello A1 Reggio Emilia", lng: 10.6340, lat: 44.7260 },
  { id: "RE26-075", amb: "H", loc: "San Prospero Strinati - Via Gramsci / Centro Commerciale I Petali", lng: 10.6440, lat: 44.7210 },
  { id: "RE26-076", amb: "H", loc: "Gardenia - Viale Isonzo / Viale Regina Elena (SS9)", lng: 10.6240, lat: 44.7040 },
  { id: "RE26-077", amb: "H", loc: "Tondo - Via Cisalpina / Asse Ovest Parco", lng: 10.6270, lat: 44.7080 },
  { id: "RE26-078", amb: "H", loc: "Santa Croce Ovest - Via Adua / Ex Area Reggiane", lng: 10.6360, lat: 44.7070 },
  { id: "RE26-079", amb: "H", loc: "Santa Croce Est - Via dell'Aeronautica / Arena Campovolo", lng: 10.6480, lat: 44.7110 },
  { id: "RE26-080", amb: "H", loc: "Polo Giudiziario - Tribunale di Reggio Emilia / Via Paterlini", lng: 10.6410, lat: 44.7060 },
  { id: "RE26-081", amb: "H", loc: "Parco Innovazione Reggiane - Piazzale Europa / Tecnopolo", lng: 10.6430, lat: 44.7010 },

  // Centro Storico (Esagono)
  { id: "RE26-082", amb: "CENTRO STORICO", loc: "Parco del Popolo - Viale Isonzo / Viale Allegri / Teatri", lng: 10.6300, lat: 44.7015 },
  { id: "RE26-083", amb: "CENTRO STORICO", loc: "San Pietro Centro - Via Dante Alighieri / Piazza Scapinelli", lng: 10.6342, lat: 44.6980 },
  { id: "RE26-084", amb: "CENTRO STORICO", loc: "San Pietro Est - Via Emilia San Pietro / Via Guidelli", lng: 10.6360, lat: 44.6965 },
  { id: "RE26-085", amb: "CENTRO STORICO", loc: "Duomo - Piazza Prampolini / Piazza San Giovanni / Via Malta", lng: 10.6292, lat: 44.6978 },
  { id: "RE26-086", amb: "CENTRO STORICO", loc: "Parco Alcide Cervi - Via Gazzata / Porta Castello", lng: 10.6275, lat: 44.6945 },
  { id: "RE26-087", amb: "CENTRO STORICO", loc: "Piazza Fontanesi - Piazza Antonio Fontanesi / Via Toschi", lng: 10.6310, lat: 44.6955 },
  { id: "RE26-088", amb: "CENTRO STORICO", loc: "Porta Santa Croce - Viale Roma / Via Bellaria", lng: 10.6335, lat: 44.7025 },
  { id: "RE26-089", amb: "CENTRO STORICO", loc: "Ghiara - Corso Garibaldi / Basilica della Ghiara", lng: 10.6268, lat: 44.6970 }
];

console.log(`Configuring dataset: ${nuoveAree.length} nuove aree + ${areeGiaPresentiRaw.length} aree gia presenti = ${nuoveAree.length + areeGiaPresentiRaw.length} aree totali.`);
console.log(`Configuring dataset: ${sitiPuntuali.length} siti puntuali.`);

// Costruzione GeoJSON Aree di Ricerca (8 nuove + 89 gia presenti = 97)
const featuresAree = [];

for (const a of nuoveAree) {
  featuresAree.push({
    type: "Feature",
    geometry: {
      type: "Point",
      coordinates: [a.lng, a.lat]
    },
    properties: {
      id_pubblico: a.id_pubblico,
      anno: 2026,
      ambito: a.ambito,
      tipo: "area_ricerca",
      persistenza: "nuova_area",
      stato: "area_di_ricerca",
      localita: a.localita,
      raggio_m: 150,
      fonte: "Programma Annuale SRB 2026",
      precisione: "Posizione ricostruita da cartografia pubblicata",
      note: a.note || ""
    }
  });
}

for (const a of areeGiaPresentiRaw) {
  featuresAree.push({
    type: "Feature",
    geometry: {
      type: "Point",
      coordinates: [a.lng, a.lat]
    },
    properties: {
      id_pubblico: a.id,
      anno: 2026,
      ambito: a.amb,
      tipo: "area_ricerca",
      persistenza: "gia_presente",
      stato: "area_di_ricerca",
      localita: a.loc,
      raggio_m: 150,
      fonte: "Programma Annuale SRB 2026",
      precisione: "Posizione ricostruita da cartografia pubblicata",
      note: "Area di ricerca già presente nel Programma annuale precedente (2025)"
    }
  });
}

const geojsonAree = {
  type: "FeatureCollection",
  features: featuresAree
};

fs.writeFileSync('public/data/aree_ricerca_2026.geojson', JSON.stringify(geojsonAree, null, 2));
console.log('Saved public/data/aree_ricerca_2026.geojson with', featuresAree.length, 'features');

// Costruzione GeoJSON Siti Puntuali (11)
const featuresSiti = sitiPuntuali.map(s => ({
  type: "Feature",
  geometry: {
    type: "Point",
    coordinates: [s.lng, s.lat]
  },
  properties: {
    id_pubblico: s.id_pubblico,
    anno: 2026,
    ambito: s.ambito,
    tipo: "sito_puntuale",
    stato: "istanza",
    persistenza: "sito_puntuale_istanza",
    localita: s.localita,
    raggio_m: null,
    fonte: "Programma Annuale SRB 2026",
    precisione: "Posizione ricostruita da cartografia pubblicata",
    procedimento: s.procedimento,
    note: s.note || "Localizzazione oggetto di specifica istanza autorizzativa ai sensi dell'art. 10 del Regolamento Comunale"
  }
}));

const geojsonSiti = {
  type: "FeatureCollection",
  features: featuresSiti
};

fs.writeFileSync('public/data/siti_puntuali_2026.geojson', JSON.stringify(geojsonSiti, null, 2));
console.log('Saved public/data/siti_puntuali_2026.geojson with', featuresSiti.length, 'features');
