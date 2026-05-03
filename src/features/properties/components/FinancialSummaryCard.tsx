// FinancialSummaryCard — standalone investment return calculator.
//
// Accepts a Property and lets the user interactively project their
// returns before committing to invest. Renders as a self-contained card
// suitable for placement in a sticky sidebar or a modal.
//
// Rules:
//   - Pure presentational — no API calls, no context reads.
//   - All layout uses Bootstrap utilities; zero inline styles except the
//     progress-bar width which Bootstrap itself requires as inline.
//   - The "Invest Now" button is intentionally a stub — wire up a real
//     payment flow by providing the optional onInvest callback.

import { useState } from 'react';
import type { Property } from '@/types';
import { formatCurrency } from '@/utils/formatters';

interface FinancialSummaryCardProps {
  property:  Property;
  onInvest?: (amount: number) => void;
}

export function FinancialSummaryCard({ property: p, onInvest }: FinancialSummaryCardProps) {
  const [amount, setAmount] = useState(p.minInvestment);

  const isOpen       = p.status === 'open';
  const annualReturn = (amount * p.expectedReturn) / 100;
  const totalReturn  = annualReturn * (p.tenureMonths / 12);
  const maturity     = amount + totalReturn;
  const isBelowMin   = amount < p.minInvestment;

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = Number(e.target.value);
    if (!isNaN(val) && val >= 0) setAmount(val);
  }

  function handleInvest() {
    if (onInvest && isOpen && !isBelowMin) onInvest(amount);
  }

  const ctaLabel = isOpen ? 'Invest Now'
                 : p.status === 'funded' ? 'Fully Funded'
                 : 'Closed';

  return (
    <div className="card border-0 shadow p-4">

      <h5 className="fw-bold mb-1">Investment Calculator</h5>
      <p className="text-muted small mb-4">Estimate your returns before investing.</p>

      {/* Amount input */}
      <label htmlFor="invest-amount" className="form-label small fw-semibold mb-1">
        Investment Amount
      </label>
      <div className="input-group input-group-sm mb-1">
        <span className="input-group-text">₹</span>
        <input
          id="invest-amount"
          type="number"
          className={`form-control ${isBelowMin ? 'is-invalid' : ''}`}
          value={amount}
          min={p.minInvestment}
          step={p.minInvestment}
          onChange={handleChange}
          disabled={!isOpen}
          aria-describedby={isBelowMin ? 'invest-amount-error' : undefined}
        />
      </div>
      {isBelowMin && (
        <div id="invest-amount-error" className="text-danger small mb-2">
          Minimum investment is {formatCurrency(p.minInvestment)}.
        </div>
      )}

      {/* Return projection table */}
      <div className="bg-light rounded-3 p-3 mt-3">
        {[
          { label: 'Your Investment',                         value: formatCurrency(amount)      },
          { label: `Annual Return (${p.expectedReturn}% p.a.)`, value: formatCurrency(annualReturn) },
          { label: `Total Return (${p.tenureMonths} months)`,   value: formatCurrency(totalReturn)  },
        ].map(({ label, value }) => (
          <div key={label} className="d-flex justify-content-between small mb-1">
            <span className="text-muted">{label}</span>
            <span className="fw-semibold">{value}</span>
          </div>
        ))}

        <hr className="my-2" />

        <div className="d-flex justify-content-between">
          <span className="fw-semibold small">Maturity Amount</span>
          <span className="fw-bold text-success">{formatCurrency(maturity)}</span>
        </div>
      </div>

      <p className="text-muted text-xs text-center mt-2 mb-3">
        * Projected returns are indicative and not guaranteed.
      </p>

      <button
        type="button"
        className="btn btn-primary w-100 fw-semibold"
        disabled={!isOpen || isBelowMin}
        onClick={handleInvest}
        aria-disabled={!isOpen || isBelowMin}
      >
        {ctaLabel}
      </button>

    </div>
  );
}
