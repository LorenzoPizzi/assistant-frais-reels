import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

import { TaxSummary } from '../../../shared/models/tax.models';

@Component({
  selector: 'app-tax-summary',
  imports: [CommonModule],
  templateUrl: './tax-summary.component.html',
  styleUrl: './tax-summary.component.css',
})
export class TaxSummaryComponent {
  @Input({ required: true }) summary!: TaxSummary;

  private readonly currencyFormatter = new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  });

  formatAmount(value: number): string {
    return this.currencyFormatter.format(value || 0);
  }
}
