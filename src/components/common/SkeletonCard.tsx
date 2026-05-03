// SkeletonCard — loading placeholder for PropertyCard (grid variant).
//
// Mirrors the exact structure and dimensions of PropertyCard so the layout
// doesn't shift when real data arrives (avoids Cumulative Layout Shift).
//
// Structure matches PropertyCard grid variant:
//   image area (180px)  → .property-card-img handles the height via CSS class
//   card-body
//     title line
//     location line
//     2-col stat panel  → Price | Yield  (matches StatRow in PropertyCard)
//
// aria-hidden="true" hides the entire skeleton from screen readers — there
// is nothing meaningful to announce while content is loading.

export function SkeletonCard() {
  return (
    <div className="card h-100 border-0 shadow-sm" aria-hidden="true">

      {/* Image area — .property-card-img provides the 180px height */}
      <div className="property-card-img bg-secondary-subtle w-100 placeholder-glow">
        <span className="placeholder w-100 h-100 d-block" />
      </div>

      <div className="card-body d-flex flex-column">

        {/* Title */}
        <h6 className="placeholder-glow mb-2">
          <span className="placeholder col-9 rounded" />
        </h6>

        {/* Location */}
        <p className="placeholder-glow mb-3">
          <span className="placeholder col-6 rounded" />
        </p>

        {/* 2-col stat panel: Price | Yield */}
        <div className="row g-0 border rounded-3 overflow-hidden mt-auto">
          <div className="col-6 border-end text-center py-2 px-1 placeholder-glow">
            <span className="placeholder col-7 d-block mx-auto mb-1 rounded" />
            <span className="placeholder col-5 d-block mx-auto rounded" />
          </div>
          <div className="col-6 text-center py-2 px-1 placeholder-glow">
            <span className="placeholder col-7 d-block mx-auto mb-1 rounded" />
            <span className="placeholder col-5 d-block mx-auto rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}
