import React from 'react';
import { ProgramYear } from '../types';
import { APP_CONFIG } from '../config';

interface InformationPageProps {
  selectedYear?: ProgramYear;
}

export const InformationPage: React.FC<InformationPageProps> = ({ selectedYear = APP_CONFIG.year }) => {
  const progInfo = APP_CONFIG.programs[selectedYear];
  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-8 bg-surface-subtle">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header Documento */}
        <div className="p-6 md:p-8 rounded-3xl bg-white border border-ink/8 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal font-extrabold text-xs uppercase tracking-wider mb-1">
              <i className="ph-bold ph-shield-check text-base"></i>
              <span>Quadro Informativo Ufficiale</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-ink tracking-tight">
              Regolamento e Programma Annuale SRB
            </h1>
            <p className="text-xs md:text-sm font-semibold text-teal uppercase tracking-tight mt-0.5">
              Comune di Reggio Emilia · {progInfo.label}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <img 
              src="./reggio-emilia.png" 
              alt="Comune di Reggio Emilia" 
              className="h-12 w-auto object-contain"
            />
          </div>
        </div>

        {/* 6 Punti Fondamentali (Sezione 20 dei Requisiti) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* 1. FONTE */}
          <div className="p-5 rounded-2xl bg-white border border-ink/8 shadow-card flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-teal font-black text-xs uppercase tracking-wider mb-2">
                <i className="ph-bold ph-book-open text-base"></i>
                <span>1. Fonte Ufficiale</span>
              </div>
              <h2 className="text-base font-extrabold text-ink mb-1.5">
                Comune di Reggio Emilia
              </h2>
              <p className="text-xs text-ink-muted leading-relaxed font-medium">
                Documento ufficiale: <em>“Programma Annuale delle Installazioni Fisse per la Telefonia Mobile 2026”</em>.
                Il Programma raccoglie e sintetizza i piani presentati al Comune dai gestori autorizzati di telecomunicazioni.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-ink/6 text-[11px] font-bold text-teal">
              Pubblicato all'Albo Pretorio on-line
            </div>
          </div>

          {/* 2. RIFERIMENTO NORMATIVO */}
          <div className="p-5 rounded-2xl bg-white border border-ink/8 shadow-card flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-teal font-black text-xs uppercase tracking-wider mb-2">
                <i className="ph-bold ph-scales text-base"></i>
                <span>2. Riferimento Normativo</span>
              </div>
              <h2 className="text-base font-extrabold text-ink mb-1.5">
                Regolamento Comunale SRB
              </h2>
              <p className="text-xs text-ink-muted leading-relaxed font-medium">
                Approvato con <strong>Delibera di Consiglio Comunale n. 131 del 10/07/2023</strong>.
                Ai sensi dell'<strong>art. 10</strong> del Regolamento, tutti i gestori presentano annualmente al Comune il proprio programma delle installazioni fisse, soggetto a consultazione pubblica per 45 giorni.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-ink/6 text-[11px] font-bold text-teal">
              Delibera C.C. n. 131/2023 · Art. 10
            </div>
          </div>

          {/* 3. METODO DI RILEVAMENTO */}
          <div className="p-5 rounded-2xl bg-white border border-ink/8 shadow-card flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-teal font-black text-xs uppercase tracking-wider mb-2">
                <i className="ph-bold ph-compass text-base"></i>
                <span>3. Metodo Cartografico</span>
              </div>
              <h2 className="text-base font-extrabold text-ink mb-1.5">
                Ricostruzione Cartografica Rigorosa
              </h2>
              <p className="text-xs text-ink-muted leading-relaxed font-medium">
                Le localizzazioni sono ricavate rigorosamente dalla cartografia e dalle tavole territoriali d'ambito pubblicate nel Programma ufficiale del Comune di Reggio Emilia. Nessun dato o coordinata è stato inventato o alterato.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-ink/6 text-[11px] font-bold text-teal">
              Fedeltà documentale al 100%
            </div>
          </div>

          {/* 4. PRECISIONE DELLA POSIZIONE */}
          <div className="p-5 rounded-2xl bg-white border border-ink/8 shadow-card flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-teal font-black text-xs uppercase tracking-wider mb-2">
                <i className="ph-bold ph-target text-base"></i>
                <span>4. Precisione Localizzazione</span>
              </div>
              <h2 className="text-base font-extrabold text-ink mb-1.5">
                Posizione Ricostruita da Cartografia
              </h2>
              <p className="text-xs text-ink-muted leading-relaxed font-medium">
                Quando non disponibili coordinate originarie puntuali fornite dagli atti di rilascio, i centroidi sono georeferenziati dalle tavole grafiche pubblicate ed hanno valore pianificatorio e rappresentativo per la delimitazione dell'area.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-ink/6 text-[11px] font-bold text-teal">
              Classificazione: “Posizione ricostruita da cartografia pubblicata”
            </div>
          </div>

          {/* 5. AREA DI RICERCA (BUFFER 150 M) */}
          <div className="p-5 rounded-2xl bg-white border border-teal/30 shadow-card flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-teal font-black text-xs uppercase tracking-wider mb-2">
                <i className="ph-bold ph-circle-dashed text-base"></i>
                <span>5. Area di Ricerca (Raggio 150 m)</span>
              </div>
              <h2 className="text-base font-extrabold text-teal-dark mb-1.5">
                Raggio = 150 m · Diametro = 300 m
              </h2>
              <p className="text-xs text-ink-muted leading-relaxed font-medium">
                All'interno dell'area di ricerca circolare di raggio 150 metri, i gestori possono presentare l'istanza autorizzativa per un singolo sito puntuale.
              </p>
              <div className="mt-3 p-2.5 rounded-xl bg-teal-soft border border-teal/20 text-[11px] text-teal-dark leading-snug">
                <strong>Avvertenza:</strong> Il buffer NON costituisce rappresentazione della copertura radio, dei livelli di campo elettromagnetico, dell'esposizione o di distanze di sicurezza, bensì l'ambito geografico di ricerca.
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-ink/6 text-[11px] font-bold text-teal">
              Buffer geografico Turf.js scalabile
            </div>
          </div>

          {/* 6. RISERVATEZZA E SANITIZZAZIONE */}
          <div className="p-5 rounded-2xl bg-white border border-ink/8 shadow-card flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-teal font-black text-xs uppercase tracking-wider mb-2">
                <i className="ph-bold ph-lock-key text-base"></i>
                <span>6. Riservatezza Gestori</span>
              </div>
              <h2 className="text-base font-extrabold text-ink mb-1.5">
                Dati Frontend 100% Sanitizzati
              </h2>
              <p className="text-xs text-ink-muted leading-relaxed font-medium">
                In conformità ai requisiti di tutela e riservatezza commerciale, <strong>il nome del gestore non compare in alcuna parte dell'applicazione</strong>: né sulla mappa, né nei popup, né nelle tabelle, né nei codici sorgente distribuiti al browser, né nei file GeoJSON ed export CSV.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-ink/6 text-[11px] font-bold text-teal">
              Anonimizzazione preventiva garantita
            </div>
          </div>

        </div>

        {/* Note Amministrative sul Procedimento */}
        <div className="p-6 rounded-3xl bg-white border border-ink/8 shadow-card space-y-3">
          <h2 className="text-base font-black text-ink flex items-center gap-2">
            <i className="ph-bold ph-info text-teal"></i>
            Procedura di Approvazione e Partecipazione
          </h2>
          <p className="text-xs text-ink-muted leading-relaxed font-medium">
            Il Programma Annuale delle Stazioni Radio Base, dopo la pubblicazione all'Albo Pretorio per 45 giorni per consentire osservazioni da parte dei cittadini, viene comunicato in Consiglio Comunale e trasmesso ad <strong>ARPAE</strong> e <strong>AUSL</strong>.
          </p>
          <p className="text-xs text-ink-muted leading-relaxed font-medium">
            Acquisite le osservazioni e formulate le relative controdeduzioni, il Programma viene esaminato dalla Commissione Consiliare competente e successivamente approvato con deliberazione della Giunta Comunale come allegato ufficiale al Regolamento.
          </p>
        </div>

      </div>
    </div>
  );
};
