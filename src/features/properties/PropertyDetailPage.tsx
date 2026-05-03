import { useParams, Link }         from 'react-router-dom';
import { usePropertyById }          from '@/hooks/usePropertyById';
import { PageContainer }            from '@/components/layout/PageContainer';
import { AlertBanner }              from '@/components/common/AlertBanner';
import { Spinner }                  from '@/components/common/Spinner';
import { DocumentList }             from '@/components/common/DocumentList';
import { FinancialSummaryCard }     from './components/FinancialSummaryCard';
import { formatCurrency, fundingPercent, capitalize, formatDate } from '@/utils/formatters';
import { ROUTES }                   from '@/router/routes';
import type { Property, PropertyDocument } from '@/types';

const TYPE_COLOR:   Record<Property['type'],   string> = { residential: 'primary', commercial: 'secondary', industrial: 'warning', land: 'success' };
const STATUS_COLOR: Record<Property['status'], string> = { open: 'success', funded: 'primary', closed: 'secondary' };

// ── Mock documents ────────────────────────────────────────────
// In production these come from a signed-URL endpoint.
// One standard set is reused across all properties in the demo.
const MOCK_DOCUMENTS: PropertyDocument[] = [
  { id: 'd1', name: 'Title Deed',                    category: 'legal',      fileSize: '3.2 MB' },
  { id: 'd2', name: 'Independent Valuation Report',  category: 'financial',  fileSize: '1.8 MB' },
  { id: 'd3', name: 'SEBI Compliance Certificate',   category: 'compliance', fileSize: '0.9 MB' },
  { id: 'd4', name: 'Property Inspection Report',    category: 'report',     fileSize: '4.1 MB' },
];

// ── Page ──────────────────────────────────────────────────────

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { property, isLoading, isError, errorMessage } = usePropertyById(id ?? '');

  if (isLoading) return <div className="py-5"><Spinner /></div>;
  if (isError || !property) return (
    <PageContainer>
      <AlertBanner message={errorMessage || 'Property not found.'} />
      <Link to={ROUTES.PROPERTIES} className="btn btn-outline-primary btn-sm mt-2">
        ← Back to Properties
      </Link>
    </PageContainer>
  );

  return (
    <div>
      <Hero property={property} />

      <PageContainer>
        <Link
          to={ROUTES.PROPERTIES}
          className="btn btn-link px-0 text-muted small mb-4 d-inline-flex align-items-center gap-1"
        >
          <i className="bi bi-arrow-left" aria-hidden="true" /> Back to Properties
        </Link>

        <div className="row g-4">

          {/* ── Left column: overview + financial highlights + documents ── */}
          <div className="col-lg-8">
            <MetricTiles property={property} />
            <FundingBar  property={property} />
            {property.description && <Description property={property} />}
            <DocumentList documents={MOCK_DOCUMENTS} className="mt-0" />
          </div>

          {/* ── Right column: investment calculator (sticky on desktop) ── */}
          <div className="col-lg-4">
            <div className="sticky-top sticky-top-offset">
              <FinancialSummaryCard property={property} />
            </div>
          </div>

        </div>
      </PageContainer>
    </div>
  );
}

// ── Hero ──────────────────────────────────────────────────────

function Hero({ property: p }: { property: Property }) {
  const heroUrl = p.imageUrl.replace('w=800', 'w=1200');
  return (
    <div className="detail-hero">
      <img src={heroUrl} alt={p.title} className="detail-hero-img" />
      <div className="detail-hero-overlay">
        <div className="container">
          <div className="d-flex flex-wrap gap-2 mb-2">
            <span className={`badge bg-${TYPE_COLOR[p.type]}`}>{capitalize(p.type)}</span>
            <span className={`badge bg-${STATUS_COLOR[p.status]} text-capitalize`}>{p.status}</span>
            {p.isVerified && (
              <span className="badge badge-verified">
                <i className="bi bi-shield-check me-1" aria-hidden="true" />Verified
              </span>
            )}
          </div>
          <h1 className="text-white fw-bold mb-1 fs-3">{p.title}</h1>
          <p className="text-white-50 mb-0 small">
            <i className="bi bi-geo-alt me-1" aria-hidden="true" />
            {p.location}
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Metric tiles ──────────────────────────────────────────────

function MetricTiles({ property: p }: { property: Property }) {
  const metrics = [
    { label: 'Expected Yield',  value: `${p.expectedReturn}% p.a.`, icon: 'bi-graph-up-arrow', color: 'text-success' },
    { label: 'Min. Investment', value: formatCurrency(p.minInvestment), icon: 'bi-wallet2',       color: 'text-primary' },
    { label: 'Tenure',          value: `${p.tenureMonths} months`,      icon: 'bi-calendar-range', color: ''            },
    { label: 'Listed',          value: formatDate(p.listedAt),          icon: 'bi-calendar-check', color: ''            },
  ];
  return (
    <div className="row g-3 mb-4">
      {metrics.map(({ label, value, icon, color }) => (
        <div key={label} className="col-6 col-sm-3">
          <div className="card border-0 shadow-sm text-center h-100 py-3">
            <i className={`bi ${icon} fs-4 mb-1 ${color || 'text-muted'}`} aria-hidden="true" />
            <div className={`fw-bold small ${color}`}>{value}</div>
            <div className="text-muted text-xs">{label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Funding progress ──────────────────────────────────────────

function FundingBar({ property: p }: { property: Property }) {
  const pct = fundingPercent(p.raisedAmount, p.targetAmount);
  return (
    <div className="card border-0 shadow-sm p-4 mb-4">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <span className="fw-semibold">Funding Progress</span>
        <span className={`badge bg-${STATUS_COLOR[p.status]} text-capitalize`}>{p.status}</span>
      </div>
      {/* Dynamic width must be inline — documented Bootstrap pattern. */}
      <div className="progress progress-sm mb-2">
        <div
          className={`progress-bar bg-${pct >= 100 ? 'secondary' : 'primary'}`}
          role="progressbar"
          style={{ width: `${pct}%` }}
          aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
          aria-label={`${pct}% funded`}
        />
      </div>
      <div className="d-flex justify-content-between small text-muted">
        <span>Raised: <strong className="text-dark">{formatCurrency(p.raisedAmount)}</strong></span>
        <span className="fw-bold text-primary">{pct}%</span>
        <span>Target: <strong className="text-dark">{formatCurrency(p.targetAmount)}</strong></span>
      </div>
    </div>
  );
}

// ── Description + highlights ──────────────────────────────────

function Description({ property: p }: { property: Property }) {
  return (
    <div className="card border-0 shadow-sm p-4 mb-4">
      <h5 className="fw-bold mb-3">About This Investment</h5>
      <p className="text-muted mb-0 lh-lg">{p.description}</p>

      {p.highlights && p.highlights.length > 0 && (
        <>
          <hr className="my-3" />
          <h6 className="fw-semibold mb-3">Key Highlights</h6>
          <ul className="list-unstyled mb-0">
            {p.highlights.map((h, i) => (
              <li key={i} className="d-flex align-items-start gap-2 mb-2">
                <i className="bi bi-check-circle-fill text-success flex-shrink-0 mt-1" aria-hidden="true" />
                <span className="text-muted small">{h}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
