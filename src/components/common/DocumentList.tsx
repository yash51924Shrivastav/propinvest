// DocumentList — renders a list of property-related documents.
//
// Each item shows the document name, category badge, file size, and a
// disabled "Download" button (in production, wire the href to a signed URL).
//
// Props:
//   documents — array of PropertyDocument items
//   className — extra class names for the wrapper card

import type { PropertyDocument, PropertyDocumentCategory } from '@/types';

const CATEGORY_CONFIG: Record<PropertyDocumentCategory, { label: string; variant: string; icon: string }> = {
  legal:      { label: 'Legal',      variant: 'primary',   icon: 'bi-file-earmark-text'    },
  financial:  { label: 'Financial',  variant: 'success',   icon: 'bi-file-earmark-bar-graph' },
  compliance: { label: 'Compliance', variant: 'warning',   icon: 'bi-file-earmark-check'   },
  report:     { label: 'Report',     variant: 'secondary', icon: 'bi-file-earmark-richtext' },
};

interface DocumentListProps {
  documents: PropertyDocument[];
  className?: string;
}

export function DocumentList({ documents, className = '' }: DocumentListProps) {
  if (documents.length === 0) return null;

  return (
    <div className={`card border-0 shadow-sm ${className}`}>
      <div className="card-header bg-white fw-semibold">
        <i className="bi bi-folder2-open me-2 text-muted" aria-hidden="true" />
        Documents &amp; Disclosures
      </div>

      <ul className="list-group list-group-flush" role="list">
        {documents.map((doc) => {
          const cfg = CATEGORY_CONFIG[doc.category];

          return (
            <li
              key={doc.id}
              className="list-group-item d-flex align-items-center gap-3 py-3"
            >
              {/* File icon */}
              <i className={`bi ${cfg.icon} fs-5 text-${cfg.variant} flex-shrink-0`} aria-hidden="true" />

              {/* Name + meta */}
              <div className="flex-grow-1 min-w-0">
                <div className="fw-semibold small text-truncate" title={doc.name}>
                  {doc.name}
                </div>
                <div className="d-flex align-items-center gap-2 mt-1">
                  <span className={`badge bg-${cfg.variant}-subtle text-${cfg.variant} border border-${cfg.variant}-subtle`}>
                    {cfg.label}
                  </span>
                  <span className="text-muted text-xs">{doc.fileSize}</span>
                </div>
              </div>

              {/* Download — disabled stub; replace href + remove disabled in production */}
              <a
                href="#"
                className="btn btn-outline-secondary btn-sm flex-shrink-0"
                aria-label={`Download ${doc.name}`}
                onClick={(e) => e.preventDefault()}
                tabIndex={0}
              >
                <i className="bi bi-download me-1" aria-hidden="true" />
                Download
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
