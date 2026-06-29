import { Injectable, computed, signal } from '@angular/core';

export type Role = 'CLIENT' | 'AGENT';

export interface ClientSession {
  readonly role: 'CLIENT';
  readonly phoneNumber: string;
  readonly walletId: number;
  readonly walletCode: string;
}

export interface AgentSession {
  readonly role: 'AGENT';
}

export type Session = ClientSession | AgentSession;

const STORAGE_KEY = 'badwallet.session';

/**
 * The backend has no authentication at all (confirmed: no Security/Auth/CORS
 * classes in badwallet-api). This store simulates a logged-in identity
 * entirely on the frontend so role-based guards have something real to
 * check. It is a thin presentation-facing adapter on purpose: swapping it
 * for real JWT auth later only touches this file and the login feature —
 * no use-case or domain code references it directly except by reading
 * `session()`.
 */
@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly _session = signal<Session | null>(readPersistedSession());

  readonly session = this._session.asReadonly();
  readonly role = computed<Role | null>(() => this._session()?.role ?? null);
  readonly isAuthenticated = computed(() => this._session() !== null);

  startClientSession(phoneNumber: string, walletId: number, walletCode: string): void {
    this.persist({ role: 'CLIENT', phoneNumber, walletId, walletCode });
  }

  startAgentSession(): void {
    this.persist({ role: 'AGENT' });
  }

  clear(): void {
    sessionStorage.removeItem(STORAGE_KEY);
    this._session.set(null);
  }

  private persist(session: Session): void {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    this._session.set(session);
  }
}

function readPersistedSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}
