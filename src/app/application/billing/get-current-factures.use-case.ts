import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BillingRepository } from '@domain/billing/billing.repository';
import { Facture, ServiceName } from '@domain/billing/facture.entity';
import { UseCase } from '@application/use-case';

export interface GetCurrentFacturesRequest {
  readonly walletCode: string;
  readonly serviceName?: ServiceName;
}

@Injectable({ providedIn: 'root' })
export class GetCurrentFacturesUseCase implements UseCase<GetCurrentFacturesRequest, Facture[]> {
  constructor(private readonly billing: BillingRepository) {}

  execute(request: GetCurrentFacturesRequest): Observable<Facture[]> {
    return this.billing.getCurrentFactures(request.walletCode, request.serviceName);
  }
}
