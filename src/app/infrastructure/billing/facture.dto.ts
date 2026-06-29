import { FactureStatus, ServiceName } from '@domain/billing/facture.entity';

export interface FactureDto {
  readonly reference: string;
  readonly walletCode: string;
  readonly serviceName: ServiceName;
  readonly amount: number;
  readonly amountDue: number;
  readonly status: FactureStatus;
  readonly periodMonth: number;
  readonly periodYear: number;
  readonly issuedAt: string;
}

export interface PayCurrentBillRequestDto {
  readonly phoneNumber: string;
  readonly serviceName: ServiceName;
  readonly amount: number;
}

export interface PaySelectedFacturesRequestDto {
  readonly phoneNumber: string;
  readonly serviceName: ServiceName;
  readonly factureReferences: string[];
}
