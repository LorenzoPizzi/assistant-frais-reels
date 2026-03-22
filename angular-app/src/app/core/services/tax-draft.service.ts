import { Injectable } from '@angular/core';

import { TaxDraft } from '../../shared/models/tax.models';

const STORAGE_KEY = 'tax-helper-frais-reels-draft';

@Injectable({ providedIn: 'root' })
export class TaxDraftService {
  read(): Partial<TaxDraft> | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Partial<TaxDraft>) : null;
    } catch {
      return null;
    }
  }

  write(value: Partial<TaxDraft>): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      // Ignore storage failures to keep the app usable without local persistence.
    }
  }

  clear(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage failures to keep reset behavior stable.
    }
  }
}
