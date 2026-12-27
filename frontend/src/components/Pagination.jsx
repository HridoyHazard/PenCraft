import { ChevronLeftIcon, ChevronRightIcon } from "./Icons";

const Pagination = ({ page, pages, onChange, label = "pagination" }) => {
  if (!pages || pages <= 1) return null;

  return (
    <nav
      aria-label={label}
      className="mt-12 flex items-center justify-center gap-4"
    >
      <button
        type="button"
        className="btn-secondary btn-sm"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeftIcon className="h-4 w-4" />
        Previous
      </button>
      <span className="text-sm font-medium text-ink-500" aria-live="polite">
        Page {page} of {pages}
      </span>
      <button
        type="button"
        className="btn-secondary btn-sm"
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        aria-label="Next page"
      >
        Next
        <ChevronRightIcon className="h-4 w-4" />
      </button>
    </nav>
  );
};

export default Pagination;
