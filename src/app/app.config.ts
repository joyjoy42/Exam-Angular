import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideNativeDateAdapter } from '@angular/material/core';
import { WalletRepository } from '@domain/wallet/wallet.repository';
import { TransactionRepository } from '@domain/transaction/transaction.repository';
import { BillingRepository } from '@domain/billing/billing.repository';
import { HttpWalletRepository } from '@infrastructure/wallet/http-wallet.repository';
import { HttpTransactionRepository } from '@infrastructure/transaction/http-transaction.repository';
import { HttpBillingRepository } from '@infrastructure/billing/http-billing.repository';
import { errorInterceptor } from '@infrastructure/http/error.interceptor';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withFetch(), withInterceptors([errorInterceptor])),
    provideAnimationsAsync(),
    provideNativeDateAdapter(),

    // Dependency-rule wiring: this is the only place a domain port is bound
    // to its HTTP adapter. Everything above this layer injects the abstract
    // repository class and never knows the Http* implementation exists.
    { provide: WalletRepository, useClass: HttpWalletRepository },
    { provide: TransactionRepository, useClass: HttpTransactionRepository },
    { provide: BillingRepository, useClass: HttpBillingRepository },
  ],
};
