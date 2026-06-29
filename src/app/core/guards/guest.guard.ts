import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionStore } from '@application/state/session.store';

/** Keeps an already-authenticated visitor off /login, sending them straight to their space. */
export const guestGuard: CanActivateFn = () => {
  const sessionStore = inject(SessionStore);
  const router = inject(Router);
  const session = sessionStore.session();

  if (!session) {
    return true;
  }
  return router.createUrlTree([session.role === 'AGENT' ? '/admin/wallets' : '/dashboard']);
};
