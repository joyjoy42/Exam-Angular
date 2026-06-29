import { Facture } from '@domain/billing/facture.entity';
import { FactureDto } from './facture.dto';

export function toFacture(dto: FactureDto): Facture {
  return {
    reference: dto.reference,
    walletCode: dto.walletCode,
    serviceName: dto.serviceName,
    amount: dto.amount,
    amountDue: dto.amountDue,
    status: dto.status,
    periodMonth: dto.periodMonth,
    periodYear: dto.periodYear,
    issuedAt: dto.issuedAt,
  };
}
