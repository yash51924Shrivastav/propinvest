import { useSearchParams } from 'react-router-dom';
import { PageContainer } from '@/components/layout/PageContainer';
import { AlertBanner } from '@/components/common/AlertBanner';
import { FilterPanel } from './components/FilterPanel';
import { PropertyGrid } from './components/PropertyGrid';
import { PaginationBar } from './components/PaginationBar';
import { useProperties } from '@/hooks/useProperties';
import { useFilters } from '@/hooks/useFilters';

export default function PropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { filters, setFilter, resetFilters, hasActiveFilters } = useFilters();
  const {
    properties,
    total,
    totalPages,
    isLoading,
    isFetching,
    isError,
    errorMessage,
    page,
  } = useProperties();

  function handlePageChange(nextPage: number) {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(nextPage));
    setSearchParams(next, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // "Updating…" badge: shown during background refetches (not initial load)
  // so users know their filter change is being applied without a full spinner.
  const refreshingBadge =
    isFetching && !isLoading ? (
      <span className="badge bg-primary-subtle text-primary border border-primary-subtle">
        <span
          className="spinner-border spinner-border-sm me-1"
          role="status"
          aria-label="Refreshing"
        />
        Updating…
      </span>
    ) : null;

  return (
    <PageContainer
      title="Investment Opportunities"
      subtitle="Curated, SEBI-compliant real estate properties open for fractional investment."
      action={refreshingBadge}
    >
      <FilterPanel
        filters={filters}
        onFilter={setFilter}
        onReset={resetFilters}
        hasActiveFilters={hasActiveFilters}
        totalResults={total}
      />

      {isError && <AlertBanner message={errorMessage} />}

      <PropertyGrid
        properties={properties}
        isLoading={isLoading}
        hasActiveFilters={hasActiveFilters}
        onReset={resetFilters}
      />

      <PaginationBar
        currentPage={page}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </PageContainer>
  );
}
