"use client";

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle, ArrowLeft, Printer } from 'lucide-react';
import { settlementService } from '@/services/apiService';
import { Settlement, SettlementDetail } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function SettlementPDFPage() {
  const router = useRouter();
  const params = useParams();
  const settlementId = params.id as string;

  const [settlement, setSettlement] = useState<SettlementDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadSettlement();
  }, [settlementId]);

  const loadSettlement = async () => {
    try {
      setLoading(true);
      const data = await settlementService.getById(settlementId);
      if (!data) {
        setError('Reddition non trouvée');
        return;
      }
      setSettlement(data);
    } catch (err) {
      setError('Erreur lors du chargement de la reddition');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
   // window.print();
    printTicket(settlement!);
  };

  const handlePrintThermique = () => {
    printThermalTicket(settlement!);
  };

   

const printTicket = (settlement: SettlementDetail) => {
  // Calcul des totaux
  const billsTotal = 
    settlement.cashCount.bills.b10000 * 10000 +
    settlement.cashCount.bills.b5000 * 5000 +
    settlement.cashCount.bills.b2000 * 2000 +
    settlement.cashCount.bills.b1000 * 1000 +
    settlement.cashCount.bills.b500 * 500;

  const coinsTotal = 
    settlement.cashCount.coins.c200 * 200 +
    settlement.cashCount.coins.c100 * 100 +
    settlement.cashCount.coins.c50 * 50 +
    settlement.cashCount.coins.c25 * 25 +
    settlement.cashCount.coins.c10 * 10 +
    settlement.cashCount.coins.c5 * 5;

  // Statut formaté
  const statusLabel = 
    settlement.status === 'approved' ? '✓ VALIDÉE' :
    settlement.status === 'close' ? '⏳ EN ATTENTE' :
    '⚠ EN RÉVISION';

  // Génération du HTML
  const printContent = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Fiche de Reddition - ${settlement.id.toUpperCase()}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: Arial, sans-serif;
          padding: 20px;
          background: white;
          color: black;
        }

        @media print {
          body { padding: 0; }
          .no-print { display: none !important; }
        }

        .container {
          max-width: 210mm;
          margin: 0 auto;
        }

        .header {
          border-bottom: 4px solid #000;
          padding-bottom: 15px;
          margin-bottom: 20px;
          display: flex;
          justify-content: space-between;
        }

        .header h1 {
          font-size: 24px;
          font-weight: bold;
          margin-bottom: 5px;
        }

        .settlement-id {
          font-size: 20px;
          font-weight: bold;
          margin-top: 5px;
        }

        .grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 20px;
        }

        .field-label {
          font-size: 12px;
          color: #666;
          margin-bottom: 3px;
        }

        .field-value {
          font-weight: 600;
          font-size: 14px;
        }

        .section {
          border: 2px solid #ccc;
          border-radius: 8px;
          padding: 15px;
          margin-bottom: 20px;
        }

        .section-title {
          font-size: 14px;
          font-weight: bold;
          border-bottom: 1px solid #000;
          padding-bottom: 8px;
          margin-bottom: 15px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
          margin-bottom: 15px;
        }

        th {
          text-align: left;
          padding: 8px 4px;
          border-bottom: 1px solid #000;
          font-weight: bold;
        }

        td {
          padding: 6px 4px;
          border-bottom: 1px solid #ddd;
        }

        .text-center { text-align: center; }
        .text-right { text-align: right; }

        .total-row td {
          border-top: 2px solid #000;
          padding-top: 8px;
          font-weight: bold;
        }

        .summary-section {
          border: 4px solid #000;
          background: #f9f9f9;
        }

        .financial-row {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px solid #ddd;
          font-size: 16px;
          font-weight: 600;
        }

        .financial-total {
          border-top: 4px solid #000;
          margin-top: 10px;
          padding-top: 15px;
          font-size: 20px;
          font-weight: bold;
        }

        .difference-positive { color: #0066cc; }
        .difference-negative { color: #cc0000; }
        .difference-zero { color: #008800; }

        .signatures {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 20px;
        }

        .signature-area {
          border: 2px solid #ccc;
          border-radius: 4px;
          height: 120px;
          background: white;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          color: #999;
        }

        .signature-label {
          font-weight: 600;
          font-size: 13px;
          text-align: center;
          margin-bottom: 3px;
        }

        .signature-name {
          font-size: 11px;
          color: #666;
          text-align: center;
        }

        .footer {
          text-align: center;
          font-size: 11px;
          color: #666;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          margin-top: 30px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Header -->
        <div class="header">
          <div>
            <h1>FICHE DE REDDITION</h1>
            <p style="font-size: 16px;">Système de Péage Automatique</p>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 12px; margin-bottom: 5px;">N° Reddition</div>
            <div class="settlement-id">${settlement.surrenderNumber.toUpperCase()}</div>
          </div>
        </div>

        <!-- Date & Status -->
        <div class="grid-2">
          <div>
            <div class="field-label">Date de création</div>
            <div class="field-value">${format(new Date(settlement.createdAt), 'dd MMMM yyyy à HH:mm', { locale: fr })}</div>
          </div>
          <div>
            <div class="field-label">Statut</div>
            <div class="field-value">${statusLabel}</div>
          </div>
        </div>

        <!-- Vacation Information -->
        <div class="section">
          <h2 class="section-title">INFORMATIONS VACATION</h2>
          <div class="grid-2">
            <div>
              <div class="field-label">Caissier</div>
              <div class="field-value">${settlement.cashier?.fullName}</div>
            </div>
            <div>
              <div class="field-label">Voie</div>
              <div class="field-value">${settlement.vacation?.lane?.name}</div>
            </div>
            <div>
              <div class="field-label">Type de vacation</div>
              <div class="field-value">${settlement.vacation?.vacationType?.name}</div>
            </div>
            <div>
              <div class="field-label">Période</div>
              <div class="field-value">
                ${settlement.vacation && format(new Date(settlement.vacation.startDatetime), 'HH:mm', { locale: fr })}
                ${settlement.vacation?.endDatetime ? ` - ${format(new Date(settlement.vacation.endDatetime), 'HH:mm', { locale: fr })}` : ''}
              </div>
            </div>
          </div>
        </div>

        <!-- Cash Count -->
        <div class="section">
          <h2 class="section-title">DÉTAIL BILLETTERIE</h2>
          <div class="grid-2">
            <!-- Bills -->
            <div>
              <h3 style="font-weight: bold; margin-bottom: 10px; font-size: 13px;">Billets</h3>
              <table>
                <thead>
                  <tr>
                    <th>Dénomination</th>
                    <th class="text-center">Quantité</th>
                    <th class="text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${[
                    { label: '10000 F', count: settlement.cashCount.bills.b10000, value: 10000 },
                    { label: '5000 F', count: settlement.cashCount.bills.b5000, value: 5000 },
                    { label: '2000 F', count: settlement.cashCount.bills.b2000, value: 2000 },
                    { label: '1000 F', count: settlement.cashCount.bills.b1000, value: 1000 },
                    { label: '500 F', count: settlement.cashCount.bills.b500, value: 500 },
                  ].map(({ label, count, value }) => `
                    <tr>
                      <td>${label}</td>
                      <td class="text-center">${count}</td>
                      <td class="text-right">${(count * value).toLocaleString('fr-FR')} FCFA</td>
                    </tr>
                  `).join('')}
                  <tr class="total-row">
                    <td colspan="2">Total Billets</td>
                    <td class="text-right">${billsTotal.toLocaleString('fr-FR')} FCFA</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Coins -->
            <div>
              <h3 style="font-weight: bold; margin-bottom: 10px; font-size: 13px;">Pièces</h3>
              <table>
                <thead>
                  <tr>
                    <th>Dénomination</th>
                    <th class="text-center">Quantité</th>
                    <th class="text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${[
                    { label: '200 F', count: settlement.cashCount.coins.c200, value: 200 },
                    { label: '100 F', count: settlement.cashCount.coins.c100, value: 100 },
                    { label: '50 F', count: settlement.cashCount.coins.c50, value: 50 },
                    { label: '25 F', count: settlement.cashCount.coins.c25, value: 25 },
                    { label: '10 F', count: settlement.cashCount.coins.c10, value: 10 },
                    { label: '5 F', count: settlement.cashCount.coins.c5, value: 5 },
                  ].map(({ label, count, value }) => `
                    <tr>
                      <td>${label}</td>
                      <td class="text-center">${count}</td>
                      <td class="text-right">${(count * value).toLocaleString('fr-FR')} FCFA</td>
                    </tr>
                  `).join('')}
                  <tr class="total-row">
                    <td colspan="2">Total Pièces</td>
                    <td class="text-right">${coinsTotal.toLocaleString('fr-FR')} FCFA</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Transactions Summary -->
        <div class="section">
          <h2 class="section-title">RÉPARTITION DES TRANSACTIONS</h2>
          <h3 style="font-weight: bold; margin-bottom: 10px; font-size: 13px;">Par Catégorie de Véhicule</h3>
          <table>
            <thead>
              <tr>
                <th>Catégorie</th>
                <th class="text-center">Nombre</th>
                <th class="text-right">Montant</th>
              </tr>
            </thead>
            <tbody>
              ${settlement.transactionsByCategory.map(item => `
                <tr>
                  <td>${item.category.label}</td>
                  <td class="text-center">${item.count}</td>
                  <td class="text-right">${item.amount.toLocaleString('fr-FR')} FCFA</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          ${settlement.transactionsByPaymentMethod.length > 0 ? `
            <h3 style="font-weight: bold; margin-bottom: 10px; margin-top: 20px; font-size: 13px;">Par Mode de Paiement</h3>
            <table>
              <thead>
                <tr>
                  <th>Mode</th>
                  <th class="text-center">Nombre</th>
                  <th class="text-right">Montant</th>
                </tr>
              </thead>
              <tbody>
                ${settlement.transactionsByPaymentMethod.map(item => `
                  <tr>
                    <td style="text-transform: capitalize;">${item.paymentMethod}</td>
                    <td class="text-center">${item.count}</td>
                    <td class="text-right">${item.amount.toLocaleString('fr-FR')} FCFA</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : ''}
        </div>

        <!-- Financial Summary -->
        <div class="section summary-section">
          <h2 class="section-title">RÉCAPITULATIF FINANCIER</h2>
          <div class="financial-row">
            <span>Total Système:</span>
            <span>${settlement.systemRevenue.toLocaleString('fr-FR')} FCFA</span>
          </div>
          <div class="financial-row">
            <span>Total Déclaré:</span>
            <span>${settlement.declaredRevenue.toLocaleString('fr-FR')} FCFA</span>
          </div>
          <div class="financial-row financial-total ${
            settlement.difference === 0 ? 'difference-zero' : 
            settlement.difference > 0 ? 'difference-positive' : 'difference-negative'
          }">
            <span>ÉCART:</span>
            <span>
              ${settlement.difference > 0 ? '+' : ''}${settlement.difference.toLocaleString('fr-FR')} FCFA
              ${settlement.difference === 0 ? ' ✓' : ''}
            </span>
          </div>
          ${settlement.difference !== 0 ? `
            <div style="text-align: center; font-size: 12px; margin-top: 8px;">
              ${settlement.difference > 0 ? '(Surplus)' : '(Manque)'}
            </div>
          ` : ''}
        </div>

        ${(settlement.cashierDeclaration.observations || settlement.notes) ? `
          <div class="section">
            <h2 class="section-title">OBSERVATIONS</h2>
            ${settlement.cashierDeclaration.observations ? `
              <div style="margin-bottom: 15px;">
                <h3 style="font-weight: bold; margin-bottom: 8px; font-size: 13px;">Caissier:</h3>
                <p style="font-size: 12px; line-height: 1.5;">${settlement.cashierDeclaration.observations}</p>
              </div>
            ` : ''}
            ${settlement.notes ? `
              <div>
                <h3 style="font-weight: bold; margin-bottom: 8px; font-size: 13px;">Percepteur:</h3>
                <p style="font-size: 12px; line-height: 1.5;">${settlement.notes}</p>
              </div>
            ` : ''}
          </div>
        ` : ''}

        <!-- Signatures -->
        <div class="section">
          <div class="signatures">
            <div>
              <div class="signature-area">
                [QR Code]<br>${settlement.qrCode}
              </div>
              <div style="font-size: 11px; color: #666; text-align: center;">Code d'identification</div>
            </div>
            <div>
              <div class="signature-area"></div>
              <div class="signature-label">Signature Caissier</div>
              <div class="signature-name">${settlement.cashier?.fullName}</div>
            </div>
            <div>
              <div class="signature-area">
                ${settlement.status === 'approved' ? `
                  <div style="text-align: center;">
                    <div style="font-size: 36px; margin-bottom: 5px;">✓</div>
                    <div style="font-size: 10px;">Validé électroniquement</div>
                    ${settlement.approvedAt ? `
                      <div style="font-size: 10px; margin-top: 3px;">
                        ${format(new Date(settlement.approvedAt), 'dd/MM/yyyy HH:mm', { locale: fr })}
                      </div>
                    ` : ''}
                  </div>
                ` : ''}
              </div>
              <div class="signature-label">Signature Percepteur</div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="footer">
          <p>Document généré le ${format(new Date(), 'dd MMMM yyyy à HH:mm', { locale: fr })}</p>
          <p style="margin-top: 5px;">Système de Péage Automatique - Fiche de Reddition</p>
        </div>
      </div>
    </body>
    </html>
  `;

  // Créer une nouvelle fenêtre pour l'impression
  const printWindow = window.open('', '_blank');
  
  if (printWindow) {
    printWindow.document.write(printContent);
    printWindow.document.close();
    
    // Attendre que le contenu soit chargé avant d'imprimer
    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
      // Optionnel: fermer la fenêtre après impression
      // printWindow.close();
    };
  } else {
    alert('Veuillez autoriser les pop-ups pour imprimer le document.');
  }
};

// Utilisation dans un composant Next.js:
// <button onClick={() => printTicket(settlement)}>Imprimer</button>

const printThermalTicket = (settlement: SettlementDetail) => {
  // Calcul des totaux
  const billsTotal = 
    settlement.cashCount.bills.b10000 * 10000 +
    settlement.cashCount.bills.b5000 * 5000 +
    settlement.cashCount.bills.b2000 * 2000 +
    settlement.cashCount.bills.b1000 * 1000 +
    settlement.cashCount.bills.b500 * 500;

  const coinsTotal = 
    settlement.cashCount.coins.c200 * 200 +
    settlement.cashCount.coins.c100 * 100 +
    settlement.cashCount.coins.c50 * 50 +
    settlement.cashCount.coins.c25 * 25 +
    settlement.cashCount.coins.c10 * 10 +
    settlement.cashCount.coins.c5 * 5;

  const statusLabel = 
    settlement.status === 'approved' ? 'VALIDEE' :
    settlement.status === 'close' ? 'EN ATTENTE' :
    'EN REVISION';

  // Format thermique 80mm
  const printContent = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=80mm">
      <title>Ticket Thermique - ${settlement.id.toUpperCase()}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: 'Courier New', monospace;
          width: 80mm;
          padding: 5mm;
          background: white;
          color: black;
          font-size: 11px;
          line-height: 1.3;
        }

        @media print {
          body { padding: 0; margin: 0; }
          @page { size: 80mm auto; margin: 0; }
        }

        .center { text-align: center; }
        .bold { font-weight: bold; }
        .large { font-size: 14px; }
        .separator { 
          border-top: 1px dashed #000; 
          margin: 8px 0; 
        }
        .double-separator { 
          border-top: 2px solid #000; 
          margin: 10px 0; 
        }

        .row {
          display: flex;
          justify-content: space-between;
          margin: 3px 0;
        }

        .section-title {
          font-weight: bold;
          text-align: center;
          margin: 8px 0 5px 0;
          text-decoration: underline;
        }

        table {
          width: 100%;
          font-size: 10px;
          margin: 5px 0;
        }

        td {
          padding: 2px 0;
        }

        .amount {
          text-align: right;
          font-weight: bold;
        }

        .total-line {
          font-weight: bold;
          font-size: 12px;
          margin: 5px 0;
        }
      </style>
    </head>
    <body>
      <div class="center bold large">FICHE DE REDDITION</div>
      <div class="center">TGMS/ ${settlement.vacation?.lane?.toll?.name}</div>
      <div class="separator"></div>
      
      <div class="center bold">N° ${settlement.surrenderNumber.toUpperCase()}</div>
      <div class="center">${format(new Date(settlement.createdAt), 'dd/MM/yyyy HH:mm', { locale: fr })}</div>
      <div class="center">Statut: ${statusLabel}</div>
      
      <div class="double-separator"></div>
      
      <div class="section-title">VACATION</div>
      <div class="row">
        <span>Caissier:</span>
        <span class="bold">${settlement.cashier?.fullName}</span>
      </div>
      <div class="row">
        <span>Voie:</span>
        <span class="bold">${settlement.vacation?.lane?.name}</span>
      </div>
      <div class="row">
        <span>Type:</span>
        <span>${settlement.vacation?.vacationType?.name}</span>
      </div>
      <div class="row">
        <span>Periode:</span>
        <span>${settlement.vacation && format(new Date(settlement.vacation.startDatetime), 'HH:mm', { locale: fr })}${settlement.vacation?.endDatetime ? ` - ${format(new Date(settlement.vacation.endDatetime), 'HH:mm', { locale: fr })}` : ''}</span>
      </div>
      
      <div class="double-separator"></div>
      
      <div class="section-title">BILLETS</div>
      <table>
        ${[
          { label: '10000F', count: settlement.cashCount.bills.b10000, value: 10000 },
          { label: '5000F', count: settlement.cashCount.bills.b5000, value: 5000 },
          { label: '2000F', count: settlement.cashCount.bills.b2000, value: 2000 },
          { label: '1000F', count: settlement.cashCount.bills.b1000, value: 1000 },
          { label: '500F', count: settlement.cashCount.bills.b500, value: 500 },
        ].filter(b => b.count > 0).map(({ label, count, value }) => `
          <tr>
            <td>${label}</td>
            <td style="text-align: center;">x${count}</td>
            <td class="amount">${(count * value).toLocaleString('fr-FR')} F</td>
          </tr>
        `).join('')}
        <tr class="total-line">
          <td colspan="2">TOTAL BILLETS</td>
          <td class="amount">${billsTotal.toLocaleString('fr-FR')} F</td>
        </tr>
      </table>
      
      <div class="separator"></div>
      
      <div class="section-title">PIECES</div>
      <table>
        ${[
          { label: '200F', count: settlement.cashCount.coins.c200, value: 200 },
          { label: '100F', count: settlement.cashCount.coins.c100, value: 100 },
          { label: '50F', count: settlement.cashCount.coins.c50, value: 50 },
          { label: '25F', count: settlement.cashCount.coins.c25, value: 25 },
          { label: '10F', count: settlement.cashCount.coins.c10, value: 10 },
          { label: '5F', count: settlement.cashCount.coins.c5, value: 5 },
        ].filter(c => c.count > 0).map(({ label, count, value }) => `
          <tr>
            <td>${label}</td>
            <td style="text-align: center;">x${count}</td>
            <td class="amount">${(count * value).toLocaleString('fr-FR')} F</td>
          </tr>
        `).join('')}
        <tr class="total-line">
          <td colspan="2">TOTAL PIECES</td>
          <td class="amount">${coinsTotal.toLocaleString('fr-FR')} F</td>
        </tr>
      </table>
      
      <div class="double-separator"></div>
      
      <div class="section-title">RECAPITULATIF</div>
      <div class="row">
        <span>Total Systeme:</span>
        <span class="bold">${settlement.systemRevenue.toLocaleString('fr-FR')} F</span>
      </div>
      <div class="row">
        <span>Total Declare:</span>
        <span class="bold">${settlement.declaredRevenue.toLocaleString('fr-FR')} F</span>
      </div>
      <div class="double-separator"></div>
      <div class="row total-line" style="font-size: 14px;">
        <span>ECART:</span>
        <span style="color: ${settlement.difference === 0 ? '#008800' : settlement.difference > 0 ? '#0066cc' : '#cc0000'}">
          ${settlement.difference > 0 ? '+' : ''}${settlement.difference.toLocaleString('fr-FR')} F
        </span>
      </div>
      ${settlement.difference !== 0 ? `
        <div class="center" style="font-size: 10px; margin-top: 3px;">
          ${settlement.difference > 0 ? '(Surplus)' : '(Manque)'}
        </div>
      ` : ''}
      
      <div class="double-separator"></div>
    
      ${settlement.status === 'approved' ? `
        <div class="center bold">
          VALIDE ELECTRONIQUEMENT
          ${settlement.approvedAt ? `<br>${format(new Date(settlement.approvedAt), 'dd/MM/yyyy HH:mm', { locale: fr })}` : ''}
        </div>
      ` : ''}
      
      <div class="separator"></div>
      <div class="center" style="font-size: 9px; margin-top: 10px;">
        ${format(new Date(), 'dd/MM/yyyy HH:mm', { locale: fr })}
      </div>
      <div class="center" style="font-size: 9px;">
        TGMS
      </div>
      
      <div style="height: 20mm;"></div>
    </body>
    </html>
  `;

  const printWindow = window.open('', '_blank', 'width=302,height=600');
  
  if (printWindow) {
    printWindow.document.write(printContent);
    printWindow.document.close();
    
    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
    };
  } else {
    alert('Veuillez autoriser les pop-ups pour imprimer le ticket thermique.');
  }
};

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !settlement) {
    return (
      <div className="min-h-screen p-8">
        <Button variant="ghost" onClick={() => router.push('/settlement/history')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
        <Alert variant="destructive" className="mt-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error || 'Reddition non trouvée'}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const billsTotal =
    settlement.cashCount.bills.b10000 * 10000 +
    settlement.cashCount.bills.b5000 * 5000 +
    settlement.cashCount.bills.b2000 * 2000 +
    settlement.cashCount.bills.b1000 * 1000 +
    settlement.cashCount.bills.b500 * 500;

  const coinsTotal =
    settlement.cashCount.coins.c200 * 200 +
    settlement.cashCount.coins.c100 * 100 +
    settlement.cashCount.coins.c50 * 50 +
    settlement.cashCount.coins.c25 * 25 +
    settlement.cashCount.coins.c10 * 10 +
    settlement.cashCount.coins.c5 * 5;

  return (
    <>
      {/* Print Controls - Hidden when printing */}
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
        <Button onClick={handlePrint}>
          <Printer className="h-4 w-4 mr-2" />
          Imprimer format A4
        </Button>


        <Button onClick={handlePrintThermique}>
          <Printer className="h-4 w-4 mr-2" />
          Imprimer format Thermique
        </Button>
      </div>

      {/* PDF Content - A4 Format */}
      <div className="min-h-screen bg-white text-black p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="border-b-4 border-black pb-6 mb-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold mb-2">FICHE DE REDDITION</h1>
                <p className="text-lg">Système de Péage Automatique</p>
              </div>
              <div className="text-right">
                <div className="text-sm mb-2">N° Reddition</div>
                <div className="text-2xl font-bold">{settlement.surrenderNumber.toUpperCase()}</div>
              </div>
            </div>
          </div>

          {/* Date & Status */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <div className="text-sm text-gray-600 mb-1">Date de création</div>
              <div className="font-semibold">
                {format(new Date(settlement.createdAt), 'dd MMMM yyyy à HH:mm', { locale: fr })}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600 mb-1">Statut</div>
              <div className="font-semibold uppercase">
                {settlement.status === 'approved' && '✓ VALIDÉE'}
                {settlement.status === 'close' && '⏳ EN ATTENTE'}
                {settlement.status === 'disputed' && '⚠ EN RÉVISION'}
              </div>
            </div>
          </div>

          {/* Vacation Information */}
          <div className="border-2 border-gray-300 rounded-lg p-2 mb-6">
            <h2 className="text-ms font-bold mb-4 border-b pb-1">INFORMATIONS VACATION</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600 mb-1">Caissier</div>
                <div className="font-semibold">
                  {settlement.cashier?.fullName} 
                </div>
                <div className="text-sm text-gray-600">
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Voie</div>
                <div className="font-semibold">{settlement.vacation?.lane?.name}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Type de vacation</div>
                <div className="font-semibold">{settlement.vacation?.vacationType?.name}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Période</div>
                <div className="font-semibold">
                  {settlement.vacation && format(new Date(settlement.vacation.startDatetime), 'HH:mm', { locale: fr })}
                  {settlement.vacation?.endDatetime && ` - ${format(new Date(settlement.vacation.endDatetime), 'HH:mm', { locale: fr })}`}
                </div>
              </div>
            </div>
          </div>

          {/* Cash Count */}
          <div className="border-2 border-gray-300 rounded-lg p-2 mb-6">
            <h2 className="text-ms font-bold mb-4 border-b pb-1">DÉTAIL BILLETTERIE</h2>
            
            <div className="grid grid-cols-2 gap-6">
              {/* Bills */}
              <div>
                <h3 className="font-bold mb-3">Billets</h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-1">Dénomination</th>
                      <th className="text-center py-1">Quantité</th>
                      <th className="text-right py-1">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      
                { label: '10000 F', count: settlement.cashCount.bills.b10000, value: 10000 },
                { label: '5000 F', count: settlement.cashCount.bills.b5000, value: 5000 },
                { label: '2000 F', count: settlement.cashCount.bills.b2000, value: 2000 },
                { label: '1000 F', count: settlement.cashCount.bills.b1000, value: 1000 },
                { label: '500 F', count: settlement.cashCount.bills.b500, value: 500 },
                    ].map(({ label, count, value }) => (
                      <tr key={label} className="border-b">
                        <td className="py-1">{label}</td>
                        <td className="text-center py-1">{count}</td>
                        <td className="text-right py-1">{(count * value).toFixed(2)} €</td>
                      </tr>
                    ))}
                    <tr className="font-bold border-t-2">
                      <td colSpan={2} className="py-2">Total Billets</td>
                      <td className="text-right py-2">{billsTotal.toFixed(2)} €</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Coins */}
              <div>
                <h3 className="font-bold mb-3">Pièces</h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-1">Dénomination</th>
                      <th className="text-center py-1">Quantité</th>
                      <th className="text-right py-1">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                { label: '200 F', count: settlement.cashCount.coins.c200, value: 200 },
                { label: '100 F', count: settlement.cashCount.coins.c100, value: 100 },
                { label: '50 F', count: settlement.cashCount.coins.c50, value: 50 },
                { label: '25 F', count: settlement.cashCount.coins.c25, value: 25 },
                { label: '10 F', count: settlement.cashCount.coins.c10, value: 10 },
                { label: '5 F', count: settlement.cashCount.coins.c5, value: 5 },
                    ].map(({ label, count, value }) => (
                      <tr key={label} className="border-b">
                        <td className="py-1">{label}</td>
                        <td className="text-center py-1">{count}</td>
                        <td className="text-right py-1">{(count * value).toFixed(2)} FCFA</td>
                      </tr>
                    ))}
                    <tr className="font-bold border-t-2">
                      <td colSpan={2} className="py-2">Total Pièces</td>
                      <td className="text-right py-2">{coinsTotal.toFixed(2)} FCFA</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Other Payments */}
            {(settlement.cashCount.checks > 0 || settlement.cashCount.cards > 0) && (
              <div className="mt-4 pt-2 border-t">
                <h3 className="font-bold mb-2">Autres Moyens de Paiement</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {settlement.cashCount.checks > 0 && (
                    <div className="flex justify-between">
                      <span>Chèques:</span>
                      <span className="font-semibold">{settlement.cashCount.checks.toFixed(2)} €</span>
                    </div>
                  )}
                  {settlement.cashCount.cards > 0 && (
                    <div className="flex justify-between">
                      <span>Cartes:</span>
                      <span className="font-semibold">{settlement.cashCount.cards.toFixed(2)} €</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Transactions Summary */}
          <div className="border-2 border-gray-300 rounded-lg p-2 mb-6">
            <h2 className="text-ms font-bold mb-4 border-b pb-1">RÉPARTITION DES TRANSACTIONS</h2>
            
            <h3 className="font-bold mb-2">Par Catégorie de Véhicule</h3>
            <table className="w-full text-sm mb-4">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Catégorie</th>
                  <th className="text-center py-2">Nombre</th>
                  <th className="text-right py-2">Montant</th>
                </tr>
              </thead>
              <tbody>
                {settlement.transactionsByCategory.map(item => (
                  <tr key={item.category.id} className="border-b">
                    <td className="py-2">{item.category.label}</td>
                    <td className="text-center py-2">{item.count}</td>
                    <td className="text-right py-2">{item.amount.toFixed(2)} FCFA</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {settlement.transactionsByPaymentMethod.length > 0 && (
              <>
                <h3 className="font-bold mb-2 mt-4">Par Mode de Paiement</h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Mode</th>
                      <th className="text-center py-2">Nombre</th>
                      <th className="text-right py-2">Montant</th>
                    </tr>
                  </thead>
                  <tbody>
                    {settlement.transactionsByPaymentMethod.map(item => (
                      <tr key={item.paymentMethod} className="border-b">
                        <td className="py-2 capitalize">{item.paymentMethod}</td>
                        <td className="text-center py-2">{item.count}</td>
                        <td className="text-right py-2">{item.amount.toFixed(2)} €</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>

          {/* Financial Summary */}
          <div className="border-4 border-black rounded-lg p-2 mb-6 bg-gray-50">
            <h2 className="text-ms font-bold mb-4">RÉCAPITULATIF FINANCIER</h2>
            
            <div className="space-y-2 text-lg">
              <div className="flex justify-between py-2 border-b">
                <span className="font-semibold">Total Système:</span>
                <span className="font-bold">{settlement.systemRevenue.toFixed(2)} FCFA</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="font-semibold">Total Déclaré:</span>
                <span className="font-bold">{settlement.declaredRevenue.toFixed(2)} FCFA</span>
              </div>
              <div className={`flex justify-between py-3 text-2xl font-bold border-t-4 border-black mt-3 ${
                settlement.difference === 0 ? 'text-green-700' : 
                settlement.difference > 0 ? 'text-blue-700' : 'text-red-700'
              }`}>
                <span>ÉCART:</span>
                <span>
                  {settlement.difference > 0 ? '+' : ''}{settlement.difference.toFixed(2)} FCFA
                  {settlement.difference === 0 && ' ✓'}
                </span>
              </div>
              {settlement.difference !== 0 && (
                <div className="text-center text-sm mt-2">
                  {settlement.difference > 0 ? '(Surplus)' : '(Manque)'}
                </div>
              )}
            </div>
          </div>

          {/* Observations */}
          {(settlement.cashierDeclaration.observations || settlement.notes) && (
            <div className="border-2 border-gray-300 rounded-lg p-6 mb-6">
              <h2 className="text-ms font-bold mb-4 border-b pb-2">OBSERVATIONS</h2>
              
              {settlement.cashierDeclaration.observations && (
                <div className="mb-4">
                  <h3 className="font-bold mb-2">Caissier:</h3>
                  <p className="text-sm">{settlement.cashierDeclaration.observations}</p>
                </div>
              )}

              {settlement.notes && (
                <div>
                  <h3 className="font-bold mb-2">Percepteur:</h3>
                  <p className="text-sm">{settlement.notes}</p>
                </div>
              )}
            </div>
          )}

          {/* QR Code & Signatures */}
          <div className="border-2 border-gray-300 rounded-lg p-2 mb-6">
            <div className="grid grid-cols-3 gap-6">
              {/* QR Code */}
              <div className="text-center">
                <div className="border-2 border-gray-300 rounded p-4 mb-2 bg-white h-32 flex items-center justify-center">
                  <div className="text-xs text-gray-500">
                    [QR Code]<br/>
                    {settlement.qrCode}
                  </div>
                </div>
                <div className="text-xs text-gray-600">Code d'identification</div>
              </div>

              {/* Cashier Signature */}
              <div>
                <div className="border-2 border-gray-300 rounded p-4 mb-2 h-32 bg-white"></div>
                <div className="text-sm font-semibold text-center">Signature Caissier</div>
                <div className="text-xs text-center text-gray-600">
                  {settlement.cashier?.fullName} 
                </div>
              </div>

              {/* Percepteur Signature */}
              <div>
                <div className="border-2 border-gray-300 rounded p-4 mb-2 h-32 bg-white">
                  {settlement.status === 'approved' && (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <div className="text-4xl mb-2">✓</div>
                        <div className="text-xs">Validé électroniquement</div>
                        {settlement.approvedAt && (
                          <div className="text-xs mt-1">
                            {format(new Date(settlement.approvedAt), 'dd/MM/yyyy HH:mm', { locale: fr })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <div className="text-sm font-semibold text-center">Signature Percepteur</div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-xs text-gray-500 pt-6 border-t">
            <p>Document généré le {format(new Date(), 'dd MMMM yyyy à HH:mm', { locale: fr })}</p>
            <p className="mt-1">Système de Péage Automatique - Fiche de Reddition</p>
          </div>
        </div>
      </div>
    </>
  );
}
