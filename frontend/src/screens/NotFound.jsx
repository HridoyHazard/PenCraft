import { Link } from "react-router-dom";
import { ArrowLeftIcon, ArrowRightIcon } from "../components/Icons";
import useDocumentTitle from "../hooks/useDocumentTitle";

const NotFound = () => {
  useDocumentTitle("Page not found");

  return (
    <section className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-display text-8xl font-semibold italic leading-none text-clay-500/35 sm:text-9xl">
        404
      </p>
      <p className="eyebrow mt-5">A blank page</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-5xl">
        We couldn&apos;t find that page.
      </h1>
      <p className="mt-3 max-w-md leading-relaxed text-ink-500">
        The link may be out of date, or the page may have moved. The journal is
        still right where you left it.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">
          <ArrowLeftIcon className="h-4 w-4" />
          Back to stories
        </Link>
        <Link to="/authors" className="btn-secondary">
          Browse authors
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
};

export default NotFound;
