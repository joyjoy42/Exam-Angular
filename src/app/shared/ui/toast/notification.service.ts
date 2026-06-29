import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/**
 * Thin wrapper around MatSnackBar — the only place in the app that imports
 * Material's snackbar API directly. Components/use-cases depend on this
 * service, never on MatSnackBar, so the toast mechanism stays swappable.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly snackBar = inject(MatSnackBar);

  showSuccess(message: string): void {
    this.open(message, 'app-snackbar-success');
  }

  showError(message: string): void {
    this.open(message, 'app-snackbar-error');
  }

  showInfo(message: string): void {
    this.open(message, 'app-snackbar-info');
  }

  private open(message: string, panelClass: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 5000,
      panelClass,
      horizontalPosition: 'end',
      verticalPosition: 'top',
    });
  }
}
