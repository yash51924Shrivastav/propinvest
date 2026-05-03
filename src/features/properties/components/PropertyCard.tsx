// PropertyCard — pure presentational component.
//
// Displays the 5 core investment fields:
//   1. Image   — lazy-loaded cover photo with badge overlay
//   2. Title   — property name (truncated with tooltip on overflow)
//   3. Location — city + full address line
//   4. Price   — minimum investment entry point (formatCurrency)
//   5. Yield   — annual expected return (%)
//
// Variants:
//   grid    (default) — full vertical card, suitable for column grids
//   compact           — horizontal thumbnail layout for sidebars / dashboards
//
// Rules:
//   - Zero inline styles. All sizing/spacing uses Bootstrap utilities or
//     design-system CSS classes (_utilities.scss / _components.scss).
//   - onInvest is optional. The CTA section is omitted entirely when not provided.
//   - The component is side-effect free: no API calls, no context reads.

import { Link } from 'react-router-dom';
import type { Property } from '@/types';
import { formatCurrency, capitalize } from '@/utils/formatters';
import { buildRoute } from '@/router/routes';

// ── Types ─────────────────────────────────────────────────────

export type PropertyCardVariant = 'grid' | 'compact';

interface PropertyCardProps {
  property:  Property;
  variant?:  PropertyCardVariant;
  onInvest?: (property: Property) => void;
}

// ── Badge colour maps ──────────────────────────────────────────
// Maps domain values to Bootstrap colour variants — centralised here
// so a single edit updates every badge across both card variants.

const TYPE_COLOR: Record<Property['type'], string> = {
  residential: 'primary',
  commercial:  'secondary',
  industrial:  'warning',
  land:        'success',
};

const STATUS_COLOR: Record<Property['status'], string> = {
  open:   'success',
  funded: 'primary',
  closed: 'secondary',
};

// ── Entry point ───────────────────────────────────────────────

export function PropertyCard({
  property,
  variant = 'grid',
  onInvest,
}: PropertyCardProps) {
  if (variant === 'compact') {
    return <CompactCard property={property} onInvest={onInvest} />;
  }
  return <GridCard property={property} onInvest={onInvest} />;
}

// ── Grid variant ──────────────────────────────────────────────
// Full vertical card — use inside Bootstrap column grids.

function GridCard({
  property: p,
  onInvest,
}: {
  property: Property;
  onInvest?: (p: Property) => void;
}) {
  return (
    <div className="card h-100 border-0 shadow-sm card-hover">

      {/* ── 1. Image ── */}
      <div className="position-relative">
        <img
          src={p.imageUrl}
          alt={p.title}
          className="property-card-img w-100"
          loading="lazy"
        />
        <Badges property={p} />
      </div>

      <div className="card-body d-flex flex-column">

        {/* ── 2. Title — stretched-link makes the whole card clickable ── */}
        <h6 className="card-title fw-bold mb-1 text-truncate" title={p.title}>
          <Link
            to={buildRoute.propertyDetail(p.id)}
            className="stretched-link text-decoration-none text-dark"
          >
            {p.title}
          </Link>
        </h6>

        {/* ── 3. Location ── */}
        <p className="card-text text-muted small mb-3">
          <i className="bi bi-geo-alt me-1" aria-hidden="true" />
          {p.location}
        </p>

        {/* ── 4. Price + 5. Yield ── */}
        <StatRow price={p.minInvestment} yield_={p.expectedReturn} />

        {/* CTA — rendered only when a handler is wired up */}
        {onInvest && (
          <div className="mt-3">
            <InvestButton property={p} onInvest={onInvest} />
          </div>
        )}
      </div>
    </div>
  );
}

// ── Compact variant ───────────────────────────────────────────
// Horizontal thumbnail layout — use in sidebars, dashboards, related lists.

function CompactCard({
  property: p,
  onInvest,
}: {
  property: Property;
  onInvest?: (p: Property) => void;
}) {
  return (
    <div className="card border-0 shadow-sm card-hover">
      <div className="card-body d-flex gap-3 align-items-start">

        {/* ── 1. Image ── */}
        <img
          src={p.imageUrl}
          alt={p.title}
          className="property-thumb"
          loading="lazy"
        />

        <div className="flex-grow-1 min-w-0">

          {/* ── 2. Title + status badge ── */}
          <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
            <h6 className="card-title fw-bold mb-0 text-truncate small" title={p.title}>
              {p.title}
            </h6>
            <span
              className={`badge bg-${STATUS_COLOR[p.status]} text-capitalize flex-shrink-0`}
            >
              {p.status}
            </span>
          </div>

          {/* ── 3. Location ── */}
          <p className="card-text text-muted mb-2 small">
            <i className="bi bi-geo-alt me-1" aria-hidden="true" />
            {p.city}
          </p>

          {/* ── 4. Price + 5. Yield ── */}
          <div className="d-flex align-items-center gap-3">
            <span className="fw-bold text-success small">
              {p.expectedReturn}% p.a.
            </span>
            <span className="text-muted small">
              From {formatCurrency(p.minInvestment)}
            </span>
          </div>
        </div>

        {/* CTA — sm size to fit the compact layout */}
        {onInvest && (
          <div className="flex-shrink-0 align-self-center">
            <InvestButton property={p} onInvest={onInvest} size="sm" />
          </div>
        )}
      </div>
    </div>
  );
}

// ── Shared sub-components ─────────────────────────────────────

// Badges — overlaid on the card image (grid variant only).
function Badges({ property: p }: { property: Property }) {
  return (
    <div
      className="position-absolute top-0 start-0 m-2 d-flex gap-1 flex-wrap"
      aria-label="Property tags"
    >
      <span className={`badge bg-${TYPE_COLOR[p.type]}`}>
        {capitalize(p.type)}
      </span>
      <span className={`badge bg-${STATUS_COLOR[p.status]} text-capitalize`}>
        {p.status}
      </span>
      {p.isVerified && (
        <span className="badge badge-verified">
          <i className="bi bi-shield-check me-1" aria-hidden="true" />
          Verified
        </span>
      )}
    </div>
  );
}

// StatRow — Price and Yield side-by-side in a bordered 2-col panel.
// No inline styles: the row uses Bootstrap's border/rounded utilities;
// label text uses `.text-overline` from the design system.
function StatRow({ price, yield_ }: { price: number; yield_: number }) {
  return (
    <div
      className="row g-0 border rounded-3 overflow-hidden mt-auto"
      role="group"
      aria-label="Key investment metrics"
    >
      {/* Price */}
      <div className="col-6 border-end text-center py-2 px-1">
        <div className="fw-bold text-primary small">{formatCurrency(price)}</div>
        <div className="text-overline">Min. Price</div>
      </div>

      {/* Yield */}
      <div className="col-6 text-center py-2 px-1">
        <div className="fw-bold text-success small">{yield_}% p.a.</div>
        <div className="text-overline">Yield</div>
      </div>
    </div>
  );
}

// InvestButton — disabled automatically when property is not open.
function InvestButton({
  property: p,
  onInvest,
  size = 'default',
}: {
  property: Property;
  onInvest: (p: Property) => void;
  size?: 'default' | 'sm';
}) {
  const isOpen    = p.status === 'open';
  const sizeClass = size === 'sm' ? 'btn-sm' : 'w-100';
  const label     = p.status === 'open'   ? 'Invest Now'
                  : p.status === 'funded' ? 'Fully Funded'
                  :                         'Closed';

  return (
    // position-relative + z-index lifts the button above the stretched-link
    // overlay so it remains independently clickable.
    <button
      type="button"
      className={`btn btn-outline-primary fw-semibold position-relative ${sizeClass}`}
      style={{ zIndex: 1 }}
      disabled={!isOpen}
      onClick={() => isOpen && onInvest(p)}
      aria-disabled={!isOpen}
    >
      {label}
    </button>
  );
}
