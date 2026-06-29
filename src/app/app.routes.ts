import { Routes } from '@angular/router';
import { guestGuard } from '@core/guards/guest.guard';
import { roleGuard } from '@core/guards/role.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('@features/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    loadComponent: () => import('@core/layout/client-shell/client-shell.component').then((m) => m.ClientShellComponent),
    canActivate: [roleGuard('CLIENT')],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('@features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'transfer',
        loadComponent: () => import('@features/transfer/transfer.component').then((m) => m.TransferComponent),
      },
      {
        path: 'transactions',
        loadComponent: () =>
          import('@features/transactions/transaction-history.component').then((m) => m.TransactionHistoryComponent),
      },
      {
        path: 'bills',
        loadChildren: () => import('@features/billing/billing.routes').then((m) => m.BILLING_ROUTES),
      },
    ],
  },
  {
    path: 'admin',
    loadComponent: () => import('@core/layout/agent-shell/agent-shell.component').then((m) => m.AgentShellComponent),
    canActivate: [roleGuard('AGENT')],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'wallets' },
      { path: 'wallets', loadChildren: () => import('@features/agent/agent.routes').then((m) => m.AGENT_ROUTES) },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
