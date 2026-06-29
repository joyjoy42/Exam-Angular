import { Observable } from 'rxjs';

/**
 * Every use-case is a single-purpose, injectable class implementing this
 * shape. The uniform `execute()` entry point is what lets components and
 * tests call any use-case the same way, and lets a fake repository stand in
 * for HttpClient/TestBed in unit tests (see *.use-case.spec.ts).
 */
export interface UseCase<TRequest, TResponse> {
  execute(request: TRequest): Observable<TResponse>;
}
