import { Component } from '@angular/core';

import { TaxHelperComponent } from './features/tax-helper/tax-helper.component';

@Component({
  selector: 'app-root',
  imports: [TaxHelperComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
