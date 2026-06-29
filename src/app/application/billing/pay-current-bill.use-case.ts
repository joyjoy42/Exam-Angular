import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BillingRepository, PayCurrentBillInput } from '@domain/billing/billing.repository';
import { Wallet } from '@domain/wallet/wallet.entity';
import { UseCase } from '@application/use-case';

@Injectable({ providedIn: 'root' })
export class PayCurrentBillUseCase implements UseCase<PayCurrentBillInput, Wallet> {
  constructor(private readonly billing: BillingRepository) {}

  execute(input: PayCurrentBillInput): Observable<Wallet> {
    return this.billing.payCurrentBill(input);
  }
}
