// FilterPanel — controlled filter bar for property discovery.
//
// Filters exposed:
//   Search        → free text, debounced 400ms before hitting the URL
//   Price Range   → sets maxInvestment via preset budget tiers
//   Location      → city dropdown
//   Yield         → sets minReturn via preset return tiers
//
// Design decisions:
//   - Dropdowns with preset tiers (not free-form number inputs) for Price and Yield:
//     easier to use, prevents invalid input, matches real investor mental models.
//   - Search is debounced locally; all other filters write to the URL immediately.
//   - Active chips below the bar let users see and individually dismiss each filter.
//   - This component is purely presentational — zero API calls, zero URL writes.
//     All state lives in the parent via useFilters → useSearchParams.

import { useState, useEffect, useCallback } from 'react';
import type { PropertyFilters } from '@/types';

// ── Props ─────────────────────────────────────────────────────

interface FilterPanelProps {
  filters:          PropertyFilters;
  onFilter:         <K extends keyof PropertyFilters>(key: K, value: PropertyFilters[K]) => void;
  onReset:          () => void;
  hasActiveFilters: boolean;
  totalResults:     number;
}

// ── Static option tables ──────────────────────────────────────
// Centralised so they're easy to extend without touching JSX.

const PRICE_OPTIONS: { label: string; value: number | '' }[] = [
  { label: 'Any Budget',      value: ''       },
  { label: 'Up to ₹25,000',  value: 25_000   },
  { label: 'Up to ₹50,000',  value: 50_000   },
  { label: 'Up to ₹1 Lakh',  value: 100_000  },
  { label: 'Up to ₹2 Lakhs', value: 200_000  },
  { label: 'Up to ₹5 Lakhs', value: 500_000  },
];

const YIELD_OPTIONS: { label: string; value: number | '' }[] = [
  { label: 'Any Yield',   value: ''  },
  { label: '10%+ p.a.',   value: 10  },
  { label: '12%+ p.a.',   value: 12  },
  { label: '13%+ p.a.',   value: 13  },
  { label: '14%+ p.a.',   value: 14  },
  { label: '15%+ p.a.',   value: 15  },
];

const CITIES = [
  'Bengaluru', 'Mumbai', 'Gurugram', 'Hyderabad', 'Chennai', 'Pune',
];

const DEBOUNCE_MS = 400;

// ── Component ─────────────────────────────────────────────────

export function FilterPanel({
  filters,
  onFilter,
  onReset,
  hasActiveFilters,
  totalResults,
}: FilterPanelProps) {
  // Local draft for search — flushed to URL params only after DEBOUNCE_MS.
  // WHY: writing every keystroke to the URL would trigger a React Query
  // refetch per character. The "in-progress" value stays local; only the
  // "committed" value needs to be URL-synced and trigger a fetch.
  const [searchDraft, setSearchDraft] = useState(filters.search);

  // Sync local draft when the external filter is reset (e.g. "Clear all").
  // This is the established React pattern for "mirror an external value into
  // local state". The extra render is intentional and harmless — it only fires
  // when the parent calls resetFilters(), not on every keystroke.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setSearchDraft(filters.search); }, [filters.search]);

  // Flush draft to URL after debounce.
  // onFilter is stable (useCallback in useFilters), so including it in the
  // dependency array is correct and avoids the eslint-disable workaround.
  const flushSearch = useCallback(
    (value: string) => onFilter('search', value),
    [onFilter]
  );

  useEffect(() => {
    const timer = setTimeout(() => flushSearch(searchDraft), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchDraft, flushSearch]);

  return (
    <div className="card border-0 shadow-sm mb-4">
      <div className="card-body">

        {/* ── Filter controls ── */}
        <div className="row g-3 align-items-end">

          {/* Search */}
          <div className="col-12 col-md-4 col-lg-3">
            <label htmlFor="fp-search" className="form-label small fw-semibold mb-1">
              Search
            </label>
            <div className="input-group input-group-sm filter-search-group">
              <span className="input-group-text" aria-hidden="true">
                <i className="bi bi-search text-muted" />
              </span>
              <input
                id="fp-search"
                type="search"
                className="form-control"
                placeholder="City, title, location…"
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
                aria-label="Search properties"
              />
              {searchDraft && (
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setSearchDraft('')}
                  aria-label="Clear search"
                >
                  <i className="bi bi-x" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Price Range */}
          <div className="col-6 col-md-3 col-lg-3">
            <label htmlFor="fp-price" className="form-label small fw-semibold mb-1">
              Price Range
            </label>
            <select
              id="fp-price"
              className="form-select form-select-sm"
              value={filters.maxInvestment}
              onChange={(e) =>
                onFilter(
                  'maxInvestment',
                  e.target.value === '' ? '' : Number(e.target.value)
                )
              }
              aria-label="Filter by maximum investment"
            >
              {PRICE_OPTIONS.map(({ label, value }) => (
                <option key={label} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Location */}
          <div className="col-6 col-md-2 col-lg-2">
            <label htmlFor="fp-city" className="form-label small fw-semibold mb-1">
              Location
            </label>
            <select
              id="fp-city"
              className="form-select form-select-sm"
              value={filters.city}
              onChange={(e) => onFilter('city', e.target.value)}
              aria-label="Filter by city"
            >
              <option value="">All Cities</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Yield */}
          <div className="col-6 col-md-2 col-lg-2">
            <label htmlFor="fp-yield" className="form-label small fw-semibold mb-1">
              Min. Yield
            </label>
            <select
              id="fp-yield"
              className="form-select form-select-sm"
              value={filters.minReturn}
              onChange={(e) =>
                onFilter(
                  'minReturn',
                  e.target.value === '' ? '' : Number(e.target.value)
                )
              }
              aria-label="Filter by minimum expected return"
            >
              {YIELD_OPTIONS.map(({ label, value }) => (
                <option key={label} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Reset — aligned to the bottom of the control row */}
          {hasActiveFilters && (
            <div className="col-6 col-md-auto">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm w-100"
                onClick={onReset}
              >
                <i className="bi bi-x-circle me-1" aria-hidden="true" />
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* ── Footer: result count + active chips ── */}
        <ActiveFilterRow
          filters={filters}
          totalResults={totalResults}
          onFilter={onFilter}
        />
      </div>
    </div>
  );
}

// ── ActiveFilterRow ───────────────────────────────────────────
// Shows result count and one dismissable chip per active filter.

interface ActiveFilterRowProps {
  filters:      PropertyFilters;
  totalResults: number;
  onFilter:     <K extends keyof PropertyFilters>(key: K, value: PropertyFilters[K]) => void;
}

function ActiveFilterRow({ filters, totalResults, onFilter }: ActiveFilterRowProps) {
  const chips = buildChips(filters);

  return (
    <div
      className="d-flex align-items-center flex-wrap gap-2 mt-3"
      aria-live="polite"
      aria-atomic="true"
    >
      {/* Result count */}
      <span className="small text-muted me-1">
        <strong className="text-dark">{totalResults}</strong>{' '}
        propert{totalResults !== 1 ? 'ies' : 'y'} found
      </span>

      {/* Active filter chips */}
      {chips.map(({ key, label, clearValue }) => (
        <button
          key={key}
          type="button"
          className="btn btn-sm border rounded-pill px-2 py-0 bg-primary-subtle text-primary border-primary-subtle"
          onClick={() =>
            // The cast is necessary because clearValue is typed as the union of all
            // PropertyFilters values; TypeScript can't narrow it to the specific K here.
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onFilter(key as keyof PropertyFilters, clearValue as any)
          }
          aria-label={`Remove ${label} filter`}
        >
          {label}
          <i className="bi bi-x ms-1" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

// ── buildChips ────────────────────────────────────────────────
// Maps the active filter state to a list of dismissable chip descriptors.
// Each chip carries the filter key and the value to set when dismissed (clear value).

interface Chip {
  key:        keyof PropertyFilters;
  label:      string;
  clearValue: PropertyFilters[keyof PropertyFilters];
}

function buildChips(filters: PropertyFilters): Chip[] {
  const chips: Chip[] = [];

  if (filters.city) {
    chips.push({
      key:        'city',
      label:      `📍 ${filters.city}`,
      clearValue: '',
    });
  }

  if (filters.maxInvestment !== '') {
    const opt = PRICE_OPTIONS.find((o) => o.value === filters.maxInvestment);
    chips.push({
      key:        'maxInvestment',
      label:      opt?.label ?? `Up to ₹${filters.maxInvestment}`,
      clearValue: '',
    });
  }

  if (filters.minReturn !== '') {
    const opt = YIELD_OPTIONS.find((o) => o.value === filters.minReturn);
    chips.push({
      key:        'minReturn',
      label:      opt?.label ?? `${filters.minReturn}%+ yield`,
      clearValue: '',
    });
  }

  if (filters.search) {
    chips.push({
      key:        'search',
      label:      `"${filters.search}"`,
      clearValue: '',
    });
  }

  return chips;
}
