/**
 * Normalized pagination shape used throughout domain/application/presentation.
 * Infrastructure mappers translate Spring Data's `Page<T>` envelope into this
 * so the rest of the app never sees backend-specific field names
 * (`numberOfElements`, `pageable.offset`, ...).
 */
export interface PagedResult<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  isLast: boolean;
}
