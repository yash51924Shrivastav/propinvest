export function Footer() {
  return (
    <footer className="bg-dark text-light py-4 mt-auto">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-md-6 mb-2 mb-md-0">
            <span className="fw-bold">
              <i className="bi bi-building-fill-check me-2" />
              PropInvest
            </span>
            <span className="text-secondary ms-2 small">
              SEBI Registered Investment Platform
            </span>
          </div>
          <div className="col-md-6 text-md-end small text-secondary">
            © {new Date().getFullYear()} PropInvest. All rights reserved. &nbsp;
            <span className="badge bg-success">Regulated</span>
          </div>
        </div>
        <hr className="border-secondary my-3" />
        <p className="small text-secondary mb-0">
          <i className="bi bi-shield-check me-1" />
          Investments are subject to market risks. Read all scheme-related documents carefully.
        </p>
      </div>
    </footer>
  );
}
