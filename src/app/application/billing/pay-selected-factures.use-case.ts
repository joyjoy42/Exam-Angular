import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BillingRepository, PaySelectedFacturesInput } from '@domain/billing/billing.repository';
import { Wallet } from '@domain/wallet/wallet.entity';
import { UseCase } from '@application/use-case';

@Injectable({ providedIn: 'root' })
export class PaySelectedFacturesUseCase implements UseCase<PaySelectedFacturesInput, Wallet> {
  constructor(private readonly billing: BillingRepository) {}

  execute(input: PaySelectedFacturesInput): Observable<Wallet> {
    return this.billing.paySelectedFactures(input);
  }
}
