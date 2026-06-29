import { Injectable, signal } from '@angular/core';

/**
 * Single source of truth for "what balance is currently on screen". Every
 * mutating use-case (deposit/withdraw/transfer/pay) writes here after a
 * successful call, and the Header (and Dashboard) read it via the `balance`
 * signal — so the displayed amount updates everywhere with no page reload
 * and no manual refetch wiring between components.
 */
@Injectable({ providedIn: 'root' })
export class BalanceStore {
  private readonly _balance = signal(0);
  private readonly _currency = signal('XOF');

  readonly balance = this._balance.asReadonly();
  readonly currency = this._currency.asReadonly();

  set(balance: number, currency: string): void {
    this._balance.set(balance);
    this._currency.set(currency);
  }

  reset(): void {
    this._balance.set(0);
  }
}
