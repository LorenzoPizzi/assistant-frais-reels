import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { debounceTime, firstValueFrom } from 'rxjs';

import { TaxApiService } from '../../core/services/tax-api.service';
import { TaxDraftService } from '../../core/services/tax-draft.service';
import {
  createEmptySummary,
  createInitialDraft,
  StatusType,
  SUPPORTED_TAX_YEAR,
  TaxDraft,
  TaxSummary,
} from '../../shared/models/tax.models';
import { TaxFormComponent } from './tax-form/tax-form.component';
import { TaxSummaryComponent } from './tax-summary/tax-summary.component';

@Component({
  selector: 'app-tax-helper',
  imports: [CommonModule, ReactiveFormsModule, TaxFormComponent, TaxSummaryComponent],
  templateUrl: './tax-helper.component.html',
  styleUrl: './tax-helper.component.css',
})
export class TaxHelperComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(TaxApiService);
  private readonly draftService = inject(TaxDraftService);
  private readonly destroyRef = inject(DestroyRef);
  private suppressDraftPersistence = false;

  protected readonly supportedYear = SUPPORTED_TAX_YEAR;
  protected statusMessage = '';
  protected statusType: StatusType = '';
  protected saveMessage = 'Brouillon local vide';

  protected readonly form = this.fb.nonNullable.group({
    year: [this.supportedYear, [Validators.required, Validators.min(this.supportedYear), Validators.max(this.supportedYear)]],
    salaryAmount: [0, [Validators.min(0)]],
    employerReimbursements: [0, [Validators.min(0)]],
    vehicleType: ['none' as TaxDraft['vehicleType']],
    vehicleEnergy: ['thermal' as TaxDraft['vehicleEnergy']],
    vehiclePower: [5, [Validators.min(1), Validators.max(12)]],
    professionalKm: [0, [Validators.min(0)]],
    tollsCost: [0, [Validators.min(0)]],
    parkingCost: [0, [Validators.min(0)]],
    loanInterestCost: [0, [Validators.min(0)]],
    publicTransportCost: [0, [Validators.min(0)]],
    mealCount: [0, [Validators.min(0)]],
    mealCost: [0, [Validators.min(0)]],
    employerMealContribution: [0, [Validators.min(0)]],
    teleworkDays: [0, [Validators.min(0)]],
    teleworkCostPerDay: [0, [Validators.min(0)]],
    equipmentCost: [0, [Validators.min(0)]],
    trainingCost: [0, [Validators.min(0)]],
    phoneInternetCost: [0, [Validators.min(0)]],
    otherCost: [0, [Validators.min(0)]],
    notes: [''],
  });

  protected summary: TaxSummary = createEmptySummary(this.supportedYear);

  constructor() {
    this.restoreDraft();
    this.syncVehiclePowerState();

    this.form.controls.vehicleType.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.syncVehiclePowerState();
      });

    this.form.valueChanges
      .pipe(debounceTime(150), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        if (this.suppressDraftPersistence) {
          return;
        }

        this.draftService.write(value as Partial<TaxDraft>);
        this.saveMessage = 'Brouillon sauvegarde localement';
      });
  }

  protected get isVehiclePowerDisabled(): boolean {
    const vehicleType = this.form.controls.vehicleType.value;
    return vehicleType === 'none' || vehicleType === 'moped';
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.setStatus('Le formulaire contient des valeurs invalides.', 'error');
      return;
    }

    this.setStatus('Calcul en cours...', '');

    try {
      this.summary = await firstValueFrom(this.api.calculate(this.form.getRawValue()));
      this.setStatus('Estimation mise a jour.', 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Le calcul a echoue.';
      this.setStatus(message, 'error');
    }
  }

  protected resetForm(): void {
    this.draftService.clear();
    this.suppressDraftPersistence = true;
    this.form.reset(createInitialDraft(this.supportedYear));
    this.suppressDraftPersistence = false;
    this.summary = createEmptySummary(this.supportedYear);
    this.saveMessage = 'Brouillon local vide';
    this.setStatus('Brouillon efface.', 'warning');
    this.syncVehiclePowerState();
  }

  private restoreDraft(): void {
    const draft = this.draftService.read();
    if (draft) {
      this.suppressDraftPersistence = true;
      this.form.patchValue({ ...createInitialDraft(this.supportedYear), ...draft });
      this.suppressDraftPersistence = false;
      this.saveMessage = 'Brouillon restaure localement';
      return;
    }

    this.suppressDraftPersistence = true;
    this.form.reset(createInitialDraft(this.supportedYear));
    this.suppressDraftPersistence = false;
  }

  private syncVehiclePowerState(): void {
    if (this.isVehiclePowerDisabled) {
      this.form.controls.vehiclePower.disable({ emitEvent: false });
      this.form.controls.vehiclePower.setValue(1, { emitEvent: false });
      return;
    }

    this.form.controls.vehiclePower.enable({ emitEvent: false });
  }

  private setStatus(message: string, type: StatusType): void {
    this.statusMessage = message;
    this.statusType = type;
  }
}
