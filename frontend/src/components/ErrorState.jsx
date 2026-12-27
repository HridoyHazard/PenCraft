import { AlertIcon } from "./Icons";

const ErrorState = ({
  title = "We couldn't load this",
  message = "Something went wrong. Please try again.",
  onRetry,
}) => (
  <div
    role="alert"
    className="flex flex-col items-center justify-center rounded-2xl border border-clay-500/20 bg-clay-50 px-6 py-12 text-center"
  >
    <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-clay-100 text-clay-700">
      <AlertIcon />
    </span>
    <h2 className="font-display text-2xl font-semibold text-ink">{title}</h2>
    <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-600">
      {message}
    </p>
    {onRetry && (
      <button type="button" className="btn-secondary mt-6" onClick={onRetry}>
        Try again
      </button>
    )}
  </div>
);

export default ErrorState;
