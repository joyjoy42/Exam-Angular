import { Routes } from '@angular/router';

export const BILLING_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'current' },
  {
    path: 'current',
    loadComponent: () => import('./bills-current/bills-current.component').then((m) => m.BillsCurrentComponent),
  },
  {
    path: 'history',
    loadComponent: () => import('./bills-history/bills-history.component').then((m) => m.BillsHistoryComponent),
  },
];
