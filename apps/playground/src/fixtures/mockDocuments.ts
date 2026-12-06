function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

/**
 * Synthetic A4 (595 × 842) French bank statement pages whose visual layout
 * aligns directly with the normalized coordinates in `scenarios.ts`.
 * Zero real customer data.
 */
export const BANK_STATEMENT_PAGE_1 = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 595 842" width="595" height="842">
  <rect width="595" height="842" fill="#ffffff"/>
  <rect x="36" y="34" width="170" height="32" rx="4" fill="#007348"/>
  <text x="50" y="55" font-family="Arial, sans-serif" font-size="16" font-weight="700" fill="#ffffff">BANQUE EXEMPLE</text>
  <text x="36" y="92" font-family="Arial, sans-serif" font-size="11" fill="#4b5563">RELEVÉ DE COMPTE CHÈQUES — OCTOBRE 2026</text>
  <text x="415" y="52" font-family="Arial, sans-serif" font-size="10" fill="#374151">M. CAMILLE MARTIN</text>
  <text x="415" y="67" font-family="Arial, sans-serif" font-size="10" fill="#6b7280">14 Rue des Lilas, 75011 Paris</text>
  <text x="415" y="84" font-family="Courier New, monospace" font-size="9.5" fill="#111827">IBAN FR76 3000 4020 3600 0102 6054 720</text>
  <line x1="36" y1="110" x2="559" y2="110" stroke="#e5e7eb" stroke-width="1"/>

  <rect x="36" y="128" width="523" height="28" fill="#f3f4f6"/>
  <text x="46" y="146" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#374151">DATE</text>
  <text x="115" y="146" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#374151">OPÉRATION</text>
  <text x="405" y="146" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#374151">DÉBIT</text>
  <text x="488" y="146" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#374151">CRÉDIT</text>

  <text x="46" y="178" font-family="Courier New, monospace" font-size="10" fill="#111827">01/10</text>
  <text x="115" y="178" font-family="Arial, sans-serif" font-size="10" fill="#111827">SOLDE CRÉDITEUR AU 30/09/2026</text>
  <text x="478" y="178" font-family="Courier New, monospace" font-size="10" font-weight="700" fill="#111827">3 145,20 EUR</text>

  <text x="46" y="210" font-family="Courier New, monospace" font-size="10" fill="#111827">03/10</text>
  <text x="115" y="210" font-family="Arial, sans-serif" font-size="10" fill="#111827">PRLV SEPA LOYER HABITAT PARIS</text>
  <text x="395" y="210" font-family="Courier New, monospace" font-size="10" fill="#111827">1 240,00 EUR</text>

  <text x="46" y="242" font-family="Courier New, monospace" font-size="10" fill="#111827">06/10</text>
  <text x="115" y="242" font-family="Arial, sans-serif" font-size="10" fill="#111827">CARTE 05/10 MONOPRIX PARIS 11</text>
  <text x="408" y="242" font-family="Courier New, monospace" font-size="10" fill="#111827">84,50 EUR</text>

  <text x="46" y="274" font-family="Courier New, monospace" font-size="10" fill="#111827">12/10</text>
  <text x="115" y="274" font-family="Arial, sans-serif" font-size="10" fill="#111827">PRLV SEPA EDF PARTICULIERS</text>
  <text x="408" y="274" font-family="Courier New, monospace" font-size="10" fill="#111827">96,40 EUR</text>

  <text x="46" y="306" font-family="Courier New, monospace" font-size="10" fill="#111827">18/10</text>
  <text x="115" y="306" font-family="Arial, sans-serif" font-size="10" fill="#111827">CARTE 17/10 SNCF CONNECT</text>
  <text x="402" y="306" font-family="Courier New, monospace" font-size="10" fill="#111827">142,00 EUR</text>

  <text x="46" y="338" font-family="Courier New, monospace" font-size="10" fill="#111827">22/10</text>
  <text x="115" y="338" font-family="Arial, sans-serif" font-size="10" fill="#111827">PRLV SEPA FREE MOBILE</text>
  <text x="415" y="338" font-family="Courier New, monospace" font-size="10" fill="#111827">19,99 EUR</text>

  <text x="490" y="795" font-family="Arial, sans-serif" font-size="9" fill="#9ca3af">Page 1 / 2</text>
</svg>
`);

export const BANK_STATEMENT_PAGE_2 = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 595 842" width="595" height="842">
  <rect width="595" height="842" fill="#ffffff"/>
  <rect x="36" y="34" width="170" height="32" rx="4" fill="#007348"/>
  <text x="50" y="55" font-family="Arial, sans-serif" font-size="16" font-weight="700" fill="#ffffff">BANQUE EXEMPLE</text>
  <text x="36" y="92" font-family="Arial, sans-serif" font-size="11" fill="#4b5563">RELEVÉ DE COMPTE CHÈQUES — SUITE (OCTOBRE 2026)</text>
  <line x1="36" y1="110" x2="559" y2="110" stroke="#e5e7eb" stroke-width="1"/>

  <rect x="36" y="128" width="523" height="28" fill="#f3f4f6"/>
  <text x="46" y="146" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#374151">DATE</text>
  <text x="115" y="146" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#374151">OPÉRATION</text>
  <text x="405" y="146" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#374151">DÉBIT</text>
  <text x="488" y="146" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#374151">CRÉDIT</text>

  <text x="46" y="184" font-family="Courier New, monospace" font-size="10" fill="#111827">27/10</text>
  <text x="115" y="184" font-family="Arial, sans-serif" font-size="10" fill="#111827">VIR SEPA SALAIRE ACME FRANCE SAS</text>
  <text x="478" y="184" font-family="Courier New, monospace" font-size="10.5" font-weight="700" fill="#111827">6 410,00 EUR</text>

  <text x="46" y="218" font-family="Courier New, monospace" font-size="10" fill="#111827">29/10</text>
  <text x="115" y="218" font-family="Arial, sans-serif" font-size="10" fill="#111827">CARTE 28/10 PHARMACIE VOLTAIRE</text>
  <text x="408" y="218" font-family="Courier New, monospace" font-size="10" fill="#111827">32,10 EUR</text>

  <line x1="36" y1="255" x2="559" y2="255" stroke="#111827" stroke-width="1"/>
  <rect x="36" y="268" width="523" height="36" rx="4" fill="#f9fafb" stroke="#e5e7eb"/>
  <text x="50" y="290" font-family="Arial, sans-serif" font-size="11" font-weight="700" fill="#111827">NOUVEAU SOLDE CRÉDITEUR AU 31/10/2026</text>
  <text x="470" y="290" font-family="Courier New, monospace" font-size="12" font-weight="700" fill="#111827">9 200,00 EUR</text>

  <text x="490" y="795" font-family="Arial, sans-serif" font-size="9" fill="#9ca3af">Page 2 / 2</text>
</svg>
`);

export const PAYSLIP_SCAN_PAGE = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 595 842" width="595" height="842">
  <rect width="595" height="842" fill="#fbfaf7"/>
  <rect x="34" y="34" width="527" height="774" fill="none" stroke="#d1d5db" stroke-width="1"/>
  <text x="52" y="74" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#1f2937">BULLETIN DE PAIE</text>
  <text x="52" y="96" font-family="Arial, sans-serif" font-size="10.5" fill="#4b5563">Période : Octobre 2026 · Paiement par virement</text>

  <rect x="52" y="120" width="230" height="82" rx="4" fill="#ffffff" stroke="#e5e7eb"/>
  <text x="64" y="142" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#111827">EMPLOYEUR : NOVA STUDIO SARL</text>
  <text x="64" y="160" font-family="Arial, sans-serif" font-size="9.5" fill="#4b5563">SIRET : 891 204 510 00018</text>
  <text x="64" y="176" font-family="Arial, sans-serif" font-size="9.5" fill="#4b5563">12 Avenue République, 69002 Lyon</text>

  <rect x="310" y="120" width="232" height="82" rx="4" fill="#ffffff" stroke="#e5e7eb"/>
  <text x="322" y="142" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#111827">SALARIÉ : ALEXANDRE DUPONT</text>
  <text x="322" y="160" font-family="Arial, sans-serif" font-size="9.5" fill="#4b5563">Emploi : Directeur Technique</text>
  <text x="322" y="176" font-family="Arial, sans-serif" font-size="9.5" fill="#4b5563">Statut : Cadre · Temps plein</text>

  <rect x="52" y="232" width="490" height="26" fill="#e5e7eb"/>
  <text x="64" y="249" font-family="Arial, sans-serif" font-size="9.5" font-weight="700" fill="#111827">LIBELLÉ</text>
  <text x="330" y="249" font-family="Arial, sans-serif" font-size="9.5" font-weight="700" fill="#111827">BASE</text>
  <text x="456" y="249" font-family="Arial, sans-serif" font-size="9.5" font-weight="700" fill="#111827">MONTANT</text>

  <text x="64" y="284" font-family="Arial, sans-serif" font-size="10" fill="#111827">Salaire de base (151,67 h)</text>
  <text x="325" y="284" font-family="Courier New, monospace" font-size="10" fill="#111827">151.67</text>
  <text x="454" y="284" font-family="Courier New, monospace" font-size="10" fill="#111827">8 450,00 EUR</text>

  <text x="64" y="314" font-family="Arial, sans-serif" font-size="10" fill="#111827">Prime exceptionnelle</text>
  <text x="325" y="314" font-family="Courier New, monospace" font-size="10" fill="#111827">1.00</text>
  <text x="454" y="314" font-family="Courier New, monospace" font-size="10" fill="#111827">1 200,00 EUR</text>

  <text x="64" y="344" font-family="Arial, sans-serif" font-size="10" fill="#4b5563">Total cotisations salariales</text>
  <text x="448" y="344" font-family="Courier New, monospace" font-size="10" fill="#4b5563">-2 180,00 EUR</text>

  <text x="64" y="374" font-family="Arial, sans-serif" font-size="10" fill="#4b5563">Impôt sur le revenu prélevé à la source</text>
  <text x="454" y="374" font-family="Courier New, monospace" font-size="10" fill="#4b5563">-620,00 EUR</text>

  <rect x="52" y="420" width="490" height="58" rx="6" fill="#f3f4f6" stroke="#9ca3af"/>
  <text x="72" y="446" font-family="Arial, sans-serif" font-size="11" font-weight="700" fill="#111827">NET À PAYER AVANT IMPÔT : 7 470,00 EUR</text>
  <text x="72" y="466" font-family="Arial, sans-serif" font-size="13" font-weight="700" fill="#111827">NET PAYÉ EN EUROS</text>
  <text x="415" y="466" font-family="Courier New, monospace" font-size="15" font-weight="700" fill="#111827">6 850,00 EUR</text>
</svg>
`);

export const UTILITY_BILL_SCAN_PAGE = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 595 842" width="595" height="842">
  <rect width="595" height="842" fill="#fcfcfa"/>
  <rect x="40" y="38" width="120" height="36" rx="6" fill="#1d4ed8"/>
  <text x="58" y="62" font-family="Arial, sans-serif" font-size="16" font-weight="700" fill="#ffffff">ENERGIE+</text>
  <text x="40" y="102" font-family="Arial, sans-serif" font-size="13" font-weight="700" fill="#111827">FACTURE D'ÉLECTRICITÉ N° 2026-88412</text>
  <text x="40" y="122" font-family="Arial, sans-serif" font-size="10" fill="#6b7280">Émise le 14/11/2026 · Point de livraison 21490812345678</text>

  <rect x="315" y="138" width="240" height="88" rx="4" fill="#ffffff" stroke="#d1d5db"/>
  <text x="330" y="162" font-family="Arial, sans-serif" font-size="10.5" font-weight="700" fill="#111827">MME CLAIRE MOREAU</text>
  <text x="330" y="182" font-family="Arial, sans-serif" font-size="10.5" fill="#111827">42 Boulevard Haussmann</text>
  <text x="330" y="202" font-family="Arial, sans-serif" font-size="10.5" fill="#111827">75009 PARIS</text>

  <line x1="40" y1="256" x2="555" y2="256" stroke="#e5e7eb"/>
  <text x="40" y="286" font-family="Arial, sans-serif" font-size="11" fill="#374151">Abonnement mensuel 6 kVA</text>
  <text x="475" y="286" font-family="Courier New, monospace" font-size="11" fill="#111827">14,90 EUR</text>
  <text x="40" y="316" font-family="Arial, sans-serif" font-size="11" fill="#374151">Consommation (312 kWh)</text>
  <text x="475" y="316" font-family="Courier New, monospace" font-size="11" fill="#111827">78,42 EUR</text>
  <line x1="40" y1="340" x2="555" y2="340" stroke="#111827"/>
  <text x="40" y="368" font-family="Arial, sans-serif" font-size="12" font-weight="700" fill="#111827">TOTAL TTC À PAYER</text>
  <text x="468" y="368" font-family="Courier New, monospace" font-size="13" font-weight="700" fill="#111827">93,32 EUR</text>
</svg>
`);

export const TRUSTED_STATEMENT_PAGE = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 595 842" width="595" height="842">
  <rect width="595" height="842" fill="#ffffff"/>
  <rect x="36" y="34" width="190" height="34" rx="4" fill="#254b45"/>
  <text x="50" y="56" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#ffffff">CRÉDIT RÉGIONAL</text>
  <text x="36" y="92" font-family="Arial, sans-serif" font-size="11" fill="#4b5563">RELEVÉ MENSUEL — NOVEMBRE 2026</text>
  <text x="400" y="54" font-family="Arial, sans-serif" font-size="10" fill="#111827">MME SOPHIE BERNARD</text>
  <text x="400" y="70" font-family="Courier New, monospace" font-size="9.5" fill="#4b5563">IBAN FR76 1820 6002 1065 0123 4567 890</text>
  <line x1="36" y1="110" x2="559" y2="110" stroke="#e5e7eb"/>
  <text x="46" y="160" font-family="Courier New, monospace" font-size="10" fill="#111827">01/11   ANCIEN SOLDE CRÉDITEUR                             2 810,50 EUR</text>
  <text x="46" y="192" font-family="Courier New, monospace" font-size="10" fill="#111827">05/11   VIR SEPA SALAIRE STUDIO ALBA                       3 120,00 EUR</text>
  <text x="46" y="224" font-family="Courier New, monospace" font-size="10" fill="#111827">07/11   PRLV SEPA LOYER                                   -1 050,00 EUR</text>
  <text x="46" y="256" font-family="Courier New, monospace" font-size="10" fill="#111827">19/11   CARTE CARREFOUR MARKET                              -118,40 EUR</text>
  <rect x="36" y="292" width="523" height="36" rx="4" fill="#ecfdf5" stroke="#a7f3d0"/>
  <text x="50" y="314" font-family="Arial, sans-serif" font-size="11" font-weight="700" fill="#065f46">NOUVEAU SOLDE CRÉDITEUR AU 30/11/2026</text>
  <text x="470" y="314" font-family="Courier New, monospace" font-size="12" font-weight="700" fill="#065f46">4 762,10 EUR</text>
</svg>
`);
