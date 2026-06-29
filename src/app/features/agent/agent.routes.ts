import { Routes } from '@angular/router';

export const AGENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./wallet-list/wallet-list.component').then((m) => m.WalletListComponent),
  },
];
