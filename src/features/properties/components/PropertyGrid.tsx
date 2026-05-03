// PropertyGrid — displays a responsive grid of PropertyCards.
//
// Handles all three display states so the parent page doesn't need to:
//   isLoading=true          → skeleton grid (N shimmer placeholder cards)
//   properties.length === 0 → empty state   (contextual message + reset CTA)
//   default                 → live card grid
//
// Props are deliberately minimal — this component is purely presentational.
// It does not fetch data or write to the URL; all state flows in from the parent.
//
// Responsive breakpoints (Bootstrap row-cols utilities):
//   xs  (< 576px)   → 1 column
//   md  (≥ 768px)   → 2 columns
//   xl  (≥ 1200px)  → 3 columns

import { SkeletonCard } from '@/components/common/SkeletonCard';
import { PropertyCard, type PropertyCardVariant } from './PropertyCard';
import type { Property } from '@/types';

// ── Props ─────────────────────────────────────────────────────

interface PropertyGridProps {
  properties:       Property[];
  isLoading:        boolean;
  // Passed down to EmptyState so the "Clear filters" CTA only appears when
  // filters are actually active (not on a genuinely empty data set).
  hasActiveFilters: boolean;
  onReset:          () => void;
  // Optional invest callback — forwarded to each PropertyCard.
  // When omitted the card CTA is hidden (PropertyCard handles this).
  onInvest?:        (property: Property) => void;
  // Controls which PropertyCard layout to use. Defaults to 'grid'.
  variant?:         PropertyCardVariant;
  // How many skeleton cards to show while loading. Defaults to 6.
  skeletonCount?:   number;
}

// ── Component ─────────────────────────────────────────────────

export function PropertyGrid({
  properties,
  isLoading,
  hasActiveFilters,
  onReset,
  onInvest,
  variant = 'grid',
  skeletonCount = 6,
}: PropertyGridProps) {
  if (isLoading) {
    return <GridSkeleton count={skeletonCount} />;
  }

  if (properties.length === 0) {
    return <EmptyState hasActiveFilters={hasActiveFilters} onReset={onReset} />;
  }

  return (
    <div
      className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4"
      role="list"
      aria-label="Property listings"
    >
      {properties.map((property) => (
        <div key={property.id} className="col" role="listitem">
          <PropertyCard
            property={property}
            variant={variant}
            onInvest={onInvest}
          />
        </div>
      ))}
    </div>
  );
}

// ── GridSkeleton ──────────────────────────────────────────────
// Fills the grid with placeholder cards while data loads.
// aria-busy + aria-label on the wrapper announces the loading state
// to screen readers without polluting each individual skeleton card.

function GridSkeleton({ count }: { count: number }) {
  return (
    <div
      className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4"
      aria-busy="true"
      aria-label="Loading properties…"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="col">
          <SkeletonCard />
        </div>
      ))}
    </div>
  );
}

// ── EmptyState ────────────────────────────────────────────────
// Shown when the query returns zero results.
// Distinguishes between "no data" and "no match for current filters"
// so the CTA is contextually correct.

function EmptyState({
  hasActiveFilters,
  onReset,
}: {
  hasActiveFilters: boolean;
  onReset: () => void;
}) {
  return (
    <div className="text-center py-5" role="status">
      <i className="bi bi-building-x display-4 text-muted" aria-hidden="true" />

      {hasActiveFilters ? (
        <>
          <p className="mt-3 fw-semibold text-muted">
            No properties match your filters.
          </p>
          <p className="text-muted small mb-3">
            Try adjusting the price range, location, or yield.
          </p>
          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={onReset}
          >
            <i className="bi bi-x-circle me-1" aria-hidden="true" />
            Clear all filters
          </button>
        </>
      ) : (
        <p className="mt-3 fw-semibold text-muted">
          No properties available right now. Check back soon.
        </p>
      )}
    </div>
  );
}
