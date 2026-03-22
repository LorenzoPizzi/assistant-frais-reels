import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { TaxDraft, TaxSummary } from '../../shared/models/tax.models';

@Injectable({ providedIn: 'root' })
export class TaxApiService {
  private readonly http = inject(HttpClient);

  calculate(payload: TaxDraft): Observable<TaxSummary> {
    return this.http
      .post<TaxSummary>(`${environment.apiBaseUrl}/api/frais-reels`, payload)
      .pipe(catchError((error: HttpErrorResponse) => throwError(() => new Error(this.mapError(error)))));
  }

  private mapError(error: HttpErrorResponse): string {
    if (typeof error.error?.error === 'string') {
      return error.error.error;
    }

    if (error.status === 0) {
      return "Impossible de joindre l'API. Verifiez que le backend est lance.";
    }

    return 'Le calcul a echoue.';
  }
}
