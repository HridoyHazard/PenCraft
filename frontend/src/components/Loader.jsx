const Loader = ({ label = "Loading", className = "" }) => (
  <span role="status" aria-live="polite" className={`inline-flex ${className}`}>
    <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-r-transparent" />
    <span className="sr-only">{label}</span>
  </span>
);

export const PageLoader = ({ label = "Loading page" }) => (
  <div className="flex min-h-[55vh] flex-col items-center justify-center gap-4 text-ink-500">
    <Loader label={label} />
    <span aria-hidden="true" className="text-sm">
      Turning the page…
    </span>
  </div>
);

export default Loader;
