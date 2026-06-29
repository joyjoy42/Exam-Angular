import { Routes } from '@angular/router';

export const AGENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./wallet-list/wallet-list.component').then((m) => m.WalletListComponent),
  },
  {
    path: 'new',
    loadComponent: () => import('./wallet-create/wallet-create.component').then((m) => m.WalletCreateComponent),
  },
  {
    path: ':phone',
    loadComponent: () => import('./wallet-detail/wallet-detail.component').then((m) => m.WalletDetailComponent),
  },
];
