import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { StatusType } from '../../../shared/models/tax.models';

@Component({
  selector: 'app-tax-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './tax-form.component.html',
  styleUrl: './tax-form.component.css',
})
export class TaxFormComponent {
  @Input({ required: true }) form!: FormGroup;
  @Input({ required: true }) statusMessage = '';
  @Input({ required: true }) statusType: StatusType = '';
  @Input({ required: true }) saveMessage = '';
  @Input({ required: true }) isVehiclePowerDisabled = false;
  @Input({ required: true }) supportedYear!: number;

  @Output() readonly submitted = new EventEmitter<void>();
  @Output() readonly resetRequested = new EventEmitter<void>();

  onSubmit(): void {
    this.submitted.emit();
  }

  onReset(): void {
    this.resetRequested.emit();
  }
}
