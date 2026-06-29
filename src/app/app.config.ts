import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { WalletRepository } from '@domain/wallet/wallet.repository';
import { HttpWalletRepository } from '@infrastructure/wallet/http-wallet.repository';
import { errorInterceptor } from '@infrastructure/http/error.interceptor';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withFetch(), withInterceptors([errorInterceptor])),
    provideAnimationsAsync(),

    // Dependency-rule wiring: this is the only place a domain port is bound
    // to its HTTP adapter. Everything above this layer injects WalletRepository
    // (the abstract class) and never knows HttpWalletRepository exists.
    { provide: WalletRepository, useClass: HttpWalletRepository },
  ],
};
