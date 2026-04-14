import type { PaginationInfo } from "@/types";

/**
 * Extract the data array from a paginated API response, regardless of the key name.
 * Handles both old format (plain array) and new format ({ someKey: [...], pagination: {...} }).
 * The backend may use 'workers', 'employees', 'companies', 'payments', etc. as the key.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function extractArray<T>(response: any): T[] {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  // Find the first key whose value is an array (skip 'pagination')
  for (const key of Object.keys(response)) {
    if (key !== "pagination" && Array.isArray(response[key])) {
      return response[key];
    }
  }
  return [];
}

/**
 * Extract pagination metadata from a paginated API response.
 * Returns null if the response is a plain array (old format).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function extractPagination(response: any): PaginationInfo | null {
  if (!response || Array.isArray(response)) return null;
  return response.pagination || null;
}
