interface SpinnerProps {
  size?: 'sm' | 'md';
  label?: string;
}

export function Spinner({ size = 'md', label = 'Loading…' }: SpinnerProps) {
  return (
    <div className="d-flex justify-content-center align-items-center py-5">
      <div
        className={`spinner-border text-primary ${size === 'sm' ? 'spinner-border-sm' : ''}`}
        role="status"
      >
        <span className="visually-hidden">{label}</span>
      </div>
    </div>
  );
}
