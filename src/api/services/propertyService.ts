// ================================================================
// Property Service — mock implementation
// ================================================================
//
// Provides:
//   getProperties(filters, page)  — paginated, filtered property list
//   getPropertyById(id)           — single property lookup
//
// All functions return the same shape they would from a real REST API
// (ApiResponse / PaginatedResponse wrappers) so the UI layer never needs
// to change when this file is replaced with real HTTP calls.
//
// Filtering pipeline (applied in order):
//   1. Full-text search  (title | location | city)
//   2. Property type     (residential | commercial | industrial | land)
//   3. Status            (open | funded | closed)
//   4. City              (exact match, case-insensitive)
//   5. Min yield         (expectedReturn >= minReturn)
//   6. Max budget        (minInvestment <= maxInvestment)
//
// Pagination:
//   PAGE_SIZE items per page. The response includes `total` (unfiltered count)
//   and `totalPages` so the UI can render a pagination bar without a second call.
// ================================================================

import { mockDelay, mockError, MOCK_DELAY_SLOW } from '@/api/client';
import propertiesData from '@/api/mockData/properties.json';
import type { Property, PropertyFilters, PaginatedResponse, ApiResponse } from '@/types';

const properties: Property[] = propertiesData as Property[];

const PAGE_SIZE = 6;

// ── Service ───────────────────────────────────────────────────

export const propertyService = {

  // ── getProperties ──────────────────────────────────────────
  // Returns a filtered, paginated slice of the property list.
  // Uses MOCK_DELAY_SLOW because a real list endpoint carries more payload
  // and often hits a database with joins — slower than auth endpoints.
  async getProperties(
    filters: Partial<PropertyFilters>,
    page = 1
  ): Promise<PaginatedResponse<Property>> {
    let result = [...properties];

    // 1. Full-text search across title, full address, and city
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q)
      );
    }

    // 2. Property type
    if (filters.type) {
      result = result.filter((p) => p.type === filters.type);
    }

    // 3. Status
    if (filters.status) {
      result = result.filter((p) => p.status === filters.status);
    }

    // 4. City (case-insensitive exact match)
    if (filters.city) {
      result = result.filter(
        (p) => p.city.toLowerCase() === filters.city!.toLowerCase()
      );
    }

    // 5. Minimum yield — show only properties at or above the yield threshold
    if (filters.minReturn !== '' && filters.minReturn !== undefined) {
      result = result.filter(
        (p) => p.expectedReturn >= Number(filters.minReturn)
      );
    }

    // 6. Maximum budget — show only properties the investor can afford to enter
    if (filters.maxInvestment !== '' && filters.maxInvestment !== undefined) {
      result = result.filter(
        (p) => p.minInvestment <= Number(filters.maxInvestment)
      );
    }

    const total      = result.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const paged      = result.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    return mockDelay(
      {
        success:   true,
        data:      paged,
        total,
        page,
        pageSize:  PAGE_SIZE,
        totalPages,
        message:   '',
      },
      MOCK_DELAY_SLOW
    );
  },

  // ── getPropertyById ────────────────────────────────────────
  // 404 ApiError when the id doesn't exist — callers can use
  // `instanceof ApiError` + `err.statusCode === 404` to render
  // a "Property not found" page rather than a generic error.
  async getPropertyById(id: string): Promise<ApiResponse<Property>> {
    const property = properties.find((p) => p.id === id);

    if (!property) {
      return mockError('Property not found.', 404);
    }

    return mockDelay({ success: true, data: property });
  },
};
