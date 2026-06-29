import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role, SessionStore } from '@application/state/session.store';

/** Gates an entire route subtree to one role, redirecting to the visitor's own home if they hold the other role. */
export function roleGuard(requiredRole: Role): CanActivateFn {
  return () => {
    const sessionStore = inject(SessionStore);
    const router = inject(Router);
    const session = sessionStore.session();

    if (!session) {
      return router.createUrlTree(['/login']);
    }
    if (session.role === requiredRole) {
      return true;
    }
    return router.createUrlTree([session.role === 'AGENT' ? '/admin/wallets' : '/dashboard']);
  };
}
