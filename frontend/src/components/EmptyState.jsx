import { Link } from "react-router-dom";

const EmptyState = ({
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  icon,
}) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink/20 bg-paper-100/50 px-6 py-14 text-center">
    {icon && (
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-paper-200 text-ink-600">
        {icon}
      </span>
    )}
    <h3 className="font-display text-2xl font-semibold text-ink">{title}</h3>
    {description && (
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-500">
        {description}
      </p>
    )}
    {actionLabel && actionTo && (
      <Link to={actionTo} className="btn-primary mt-6">
        {actionLabel}
      </Link>
    )}
    {actionLabel && onAction && (
      <button type="button" className="btn-secondary mt-6" onClick={onAction}>
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
