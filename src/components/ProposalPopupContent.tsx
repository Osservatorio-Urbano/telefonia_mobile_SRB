import { SRBItem, ImpiantoEsistenteItem } from '../types';
import { APP_CONFIG } from '../config';

export function renderProposalPopupHtml(item: SRBItem): string {
  const isNuova = item.persistenza === 'nuova_area';
  const isSitoPuntuale = item.tipo === 'sito_puntuale';

  const formattedCode = APP_CONFIG.formatProposalCode(item.id_pubblico);
  const intervento = APP_CONFIG.tipiIntervento[item.tipo_intervento] || APP_CONFIG.tipiIntervento.nuovo_impianto;

  const persistenzaLabel = isNuova
    ? `Nuova proposta ${item.anno} (NO)`
    : isSitoPuntuale
    ? 'Sito puntuale (Istanza)'
    : 'Già nel piano precedente (SI)';

  return `
    <div style="font-family: 'Plus Jakarta Sans', system-ui, sans-serif; padding: 14px 16px; color: #132228; line-height: 1.4;">
      <!-- Header con Codice Univoco e Tipo Intervento -->
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; border-bottom: 1px solid rgba(19, 34, 40, 0.08); padding-bottom: 8px;">
        <span style="font-size: 16px; font-weight: 900; letter-spacing: -0.02em; color: ${intervento.color};">
          ${formattedCode}
        </span>
        <span style="font-size: 10px; font-weight: 800; text-transform: uppercase; padding: 2.5px 8px; border-radius: 9999px; background-color: ${intervento.color}15; color: ${intervento.color}; border: 1px solid ${intervento.color}35;">
          ${intervento.label}
        </span>
      </div>

      <!-- Località / Indirizzo -->
      <div style="margin-bottom: 10px;">
        <span style="font-size: 8.5px; font-weight: 800; text-transform: uppercase; color: #5A7079; letter-spacing: 0.05em; display: block;">Località / Ubicazione</span>
        <span style="font-size: 12.5px; font-weight: 700; color: #132228; display: block; margin-top: 1px;">
          ${item.localita}
        </span>
      </div>

      <!-- Griglia Dati Tematizzazione: Persistenza, Ambito, Tipologia, Geometria -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px 10px; margin-bottom: 10px; background-color: #F8FAFC; padding: 8px 10px; border-radius: 10px; border: 1px solid rgba(19, 34, 40, 0.06);">
        <div>
          <span style="font-size: 8px; font-weight: 800; text-transform: uppercase; color: #5A7079; display: block;">Persistenza Piano</span>
          <span style="font-size: 11px; font-weight: 800; color: #132228;">
            ${persistenzaLabel}
          </span>
        </div>

        <div>
          <span style="font-size: 8px; font-weight: 800; text-transform: uppercase; color: #5A7079; display: block;">Ambito SIT</span>
          <span style="font-size: 11.5px; font-weight: 800; color: #0E8C9B;">
            ${item.ambito === 'CENTRO STORICO' ? 'Centro Storico' : 'Ambito ' + item.ambito}
          </span>
        </div>

        <div>
          <span style="font-size: 8px; font-weight: 800; text-transform: uppercase; color: #5A7079; display: block;">Geometria / Buffer</span>
          <span style="font-size: 11px; font-weight: 700; color: #132228;">
            ${item.raggio_m ? `R = ${item.raggio_m} m (Ø 300 m)` : 'Punto Singolo'}
          </span>
        </div>

        <div>
          <span style="font-size: 8px; font-weight: 800; text-transform: uppercase; color: #5A7079; display: block;">Stato Procedimento</span>
          <span style="font-size: 11px; font-weight: 700; color: #132228;">
            ${item.stato === 'istanza' ? 'Istanza autorizzativa' : 'Area di ricerca'}
          </span>
        </div>
      </div>

      <!-- Fonte e Precisione Ufficiale (Rigorosamente anonimizzata e conforme) -->
      <div style="border-top: 1px solid rgba(19, 34, 40, 0.08); padding-top: 7px; font-size: 9.5px; color: #5A7079; line-height: 1.35;">
        <div><strong>Fonte:</strong> ${item.fonte}</div>
        <div style="margin-top: 2px;"><strong>Precisione:</strong> ${item.precisione}</div>
      </div>
    </div>
  `;
}

export function renderExistingSitePopupHtml(site: ImpiantoEsistenteItem): string {
  const formattedCode = APP_CONFIG.formatProposalCode(site.id_pubblico);
  const statoLower = (site.stato_impianto || '').toLowerCase();
  const badgeColor = statoLower.includes('dismesso')
    ? '#64748B'
    : statoLower.includes('corso') || statoLower.includes('non realizzato')
    ? '#D97706'
    : '#0F766E';

  return `
    <div style="font-family: 'Plus Jakarta Sans', system-ui, sans-serif; padding: 14px 16px; color: #132228; line-height: 1.4;">
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; border-bottom: 1px solid rgba(19, 34, 40, 0.08); padding-bottom: 8px;">
        <span style="font-size: 15px; font-weight: 900; letter-spacing: -0.02em; color: ${badgeColor};">
          ${formattedCode}
        </span>
        <span style="font-size: 9.5px; font-weight: 800; text-transform: uppercase; padding: 2px 8px; border-radius: 9999px; background-color: ${badgeColor}15; color: ${badgeColor}; border: 1px solid ${badgeColor}35;">
          Impianto Censito
        </span>
      </div>

      <div style="margin-bottom: 10px;">
        <span style="font-size: 8.5px; font-weight: 800; text-transform: uppercase; color: #5A7079; letter-spacing: 0.05em; display: block;">Ubicazione (Anonimizzata)</span>
        <span style="font-size: 12.5px; font-weight: 700; color: #132228; display: block; margin-top: 1px;">
          ${site.localita}
        </span>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px 10px; margin-bottom: 10px; background-color: #F8FAFC; padding: 8px 10px; border-radius: 10px; border: 1px solid rgba(19, 34, 40, 0.06);">
        <div>
          <span style="font-size: 8px; font-weight: 800; text-transform: uppercase; color: #5A7079; display: block;">Stato Impianto</span>
          <span style="font-size: 11px; font-weight: 800; color: ${badgeColor};">
            ${site.stato_impianto}
          </span>
        </div>

        <div>
          <span style="font-size: 8px; font-weight: 800; text-transform: uppercase; color: #5A7079; display: block;">Ambito SIT</span>
          <span style="font-size: 11.5px; font-weight: 800; color: #0E8C9B;">
            ${site.ambito === 'CENTRO STORICO' ? 'Centro Storico' : 'Ambito ' + site.ambito}
          </span>
        </div>

        <div>
          <span style="font-size: 8px; font-weight: 800; text-transform: uppercase; color: #5A7079; display: block;">Tecnologia</span>
          <span style="font-size: 11px; font-weight: 700; color: #132228;">
            ${site.tecnologia}
          </span>
        </div>

        <div>
          <span style="font-size: 8px; font-weight: 800; text-transform: uppercase; color: #5A7079; display: block;">Anno Realizz.</span>
          <span style="font-size: 11px; font-weight: 700; color: #132228;">
            ${site.anno_realizzazione ?? 'N.D.'}
          </span>
        </div>
      </div>

      <div style="border-top: 1px solid rgba(19, 34, 40, 0.08); padding-top: 7px; font-size: 9.5px; color: #5A7079; line-height: 1.35;">
        <div><strong>Fonte:</strong> ${site.fonte}</div>
        <div style="margin-top: 2px;"><strong>Precisione:</strong> ${site.precisione}</div>
      </div>
    </div>
  `;
}
