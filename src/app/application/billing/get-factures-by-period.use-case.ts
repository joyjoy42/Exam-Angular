import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BillingRepository } from '@domain/billing/billing.repository';
import { Facture } from '@domain/billing/facture.entity';
import { UseCase } from '@application/use-case';

export interface GetFacturesByPeriodRequest {
  readonly walletCode: string;
  readonly start: string;
  readonly end: string;
}

@Injectable({ providedIn: 'root' })
export class GetFacturesByPeriodUseCase implements UseCase<GetFacturesByPeriodRequest, Facture[]> {
  constructor(private readonly billing: BillingRepository) {}

  execute(request: GetFacturesByPeriodRequest): Observable<Facture[]> {
    return this.billing.getFacturesByPeriod(request.walletCode, request.start, request.end);
  }
}
