import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';

export type DepositSuccessChoice = 'another' | 'finished';

@Component({
  selector: 'ds-deposit-success-modal',
  templateUrl: './deposit-success-modal.component.html',
  standalone: true,
  imports: [TranslateModule],
})
export class DepositSuccessModalComponent {
  constructor(public activeModal: NgbActiveModal) {}

  choose(choice: DepositSuccessChoice): void {
    this.activeModal.close(choice);
  }
}