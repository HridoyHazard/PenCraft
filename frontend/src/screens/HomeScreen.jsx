import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import ArticleCard from "../components/ArticleCard";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import {
  ArrowRightIcon,
  CloseIcon,
  FileTextIcon,
  SearchIcon,
} from "../components/Icons";
import Pagination from "../components/Pagination";
import { ArticleGridSkeleton } from "../components/Skeletons";
import useDebouncedValue from "../hooks/useDebouncedValue";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { useGetArticlesQuery } from "../slices/articleApiSlice";
import { getErrorMessage } from "../utils/format";

const PAGE_SIZE = 9;

const HomeScreen = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get("q") || "").trim();
  const parsedPage = Number.parseInt(searchParams.get("page"), 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const [searchInput, setSearchInput] = useState(query);
  const debouncedSearch = useDebouncedValue(searchInput, 350);

  useDocumentTitle(
    query ? `Search: ${query}` : page > 1 ? `Stories · Page ${page}` : "Stories worth keeping"
  );

  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  useEffect(() => {
    const nextQuery = debouncedSearch.trim();
    // Ignore a stale debounced value while a programmatic change (such as
    // clearing the field) is still waiting for its timer to catch up.
    if (debouncedSearch !== searchInput || nextQuery === query) return;

    const next = new URLSearchParams(searchParams);
    if (nextQuery) next.set("q", nextQuery);
    else next.delete("q");
    next.delete("page");
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, query, searchInput, searchParams, setSearchParams]);

  const {
    data,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetArticlesQuery(
    { page, limit: PAGE_SIZE, search: query },
    { keepPreviousData: true }
  );

  const articles = data?.articles || [];
  const showFeatured = page === 1 && !query && articles.length > 0;
  const featuredArticle = showFeatured ? articles[0] : null;
  const gridArticles = showFeatured ? articles.slice(1) : articles;

  const setPage = (nextPage) => {
    const next = new URLSearchParams(searchParams);
    if (nextPage > 1) next.set("page", String(nextPage));
    else next.delete("page");
    setSearchParams(next);
    document.getElementById("stories")?.scrollIntoView({ behavior: "smooth" });
  };

  const clearSearch = () => {
    setSearchInput("");
    const next = new URLSearchParams(searchParams);
    next.delete("q");
    next.delete("page");
    setSearchParams(next, { replace: true });
  };

  return (
    <>
      <section className="relative overflow-hidden border-b border-ink/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 top-8 h-80 w-80 rounded-full border border-clay-500/20 sm:h-[28rem] sm:w-[28rem]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-28 h-64 w-64 rounded-full border border-ink/10 sm:h-96 sm:w-96"
        />

        <div className="container-page relative grid gap-12 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-16 lg:py-24">
          <div className="animate-rise">
            <p className="eyebrow">A community journal</p>
            <h1 className="mt-5 max-w-3xl font-display text-[3.4rem] font-semibold leading-[0.94] tracking-[-0.045em] text-ink sm:text-7xl lg:text-[5.6rem]">
              Stories worth{" "}
              <span className="font-normal italic text-clay-600">keeping.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-500 sm:text-xl">
              PenCraft is a quiet corner of the internet for essays,
              observations, and ideas. Read something that stays with you — or
              publish the piece you have been meaning to write.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to={userInfo ? "/create" : "/signup"} className="btn-primary">
                {userInfo ? "Write a story" : "Start writing"}
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <a href="#stories" className="btn-secondary">
                Browse stories
              </a>
            </div>
          </div>

          <aside className="relative border-l-2 border-clay-500 pl-6 sm:pl-8 lg:mb-2">
            <span
              aria-hidden="true"
              className="absolute -left-[0.2rem] -top-9 font-display text-8xl leading-none text-clay-500/20"
            >
              “
            </span>
            <blockquote className="font-display text-2xl italic leading-snug text-ink-700 sm:text-[1.8rem]">
              The role of a writer is not to say what we can all say, but what
              we are unable to say.
            </blockquote>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-ink-500">
              Anaïs Nin
            </p>
          </aside>
        </div>
      </section>

      <section
        id="stories"
        className="container-page scroll-mt-24 py-12 sm:py-16 lg:py-20"
      >
        <div className="flex flex-col gap-6 border-b border-ink/15 pb-7 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Latest dispatches</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.025em] text-ink sm:text-5xl">
              {query ? "Search results" : "Fresh from the desk"}
            </h2>
          </div>

          <form
            role="search"
            className="relative w-full md:w-80"
            onSubmit={(event) => event.preventDefault()}
          >
            <label htmlFor="story-search" className="sr-only">
              Search stories
            </label>
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              id="story-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by title or summary"
              maxLength={80}
              className="input py-2.5 pl-11 pr-11 text-sm"
            />
            {searchInput && (
              <button
                type="button"
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-500 transition hover:bg-ink/5 hover:text-ink"
                onClick={clearSearch}
                aria-label="Clear search"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            )}
          </form>
        </div>

        {query && !isLoading && !error && (
          <p className="mt-6 text-sm text-ink-500" role="status" aria-live="polite">
            {isFetching
              ? "Searching the journal…"
              : `${data?.total || 0} ${data?.total === 1 ? "story" : "stories"} found for `}
            {!isFetching && (
              <span className="font-semibold text-ink">“{query}”</span>
            )}
          </p>
        )}

        <div className="mt-9">
          {error ? (
            <ErrorState
              title="Stories are temporarily out of reach"
              message={getErrorMessage(error, "We couldn't load the journal right now.")}
              onRetry={refetch}
            />
          ) : isLoading ? (
            <ArticleGridSkeleton count={6} featured />
          ) : articles.length === 0 ? (
            <EmptyState
              icon={<FileTextIcon />}
              title={query ? `No stories match “${query}”` : "The first page is still blank"}
              description={
                query
                  ? "Try a shorter phrase, check the spelling, or browse all stories."
                  : "Be the first to publish a story on PenCraft."
              }
              actionLabel={query ? "Clear search" : "Write the first story"}
              onAction={query ? clearSearch : undefined}
              actionTo={query ? undefined : userInfo ? "/create" : "/signup"}
            />
          ) : (
            <div className={isFetching ? "opacity-60 transition-opacity" : "transition-opacity"}>
              {featuredArticle && (
                <div className="mb-14 border-b border-ink/10 pb-14 sm:mb-16 sm:pb-16">
                  <ArticleCard article={featuredArticle} featured eager />
                </div>
              )}

              {gridArticles.length > 0 && (
                <div className="grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                  {gridArticles.map((article, index) => (
                    <ArticleCard
                      key={article._id}
                      article={article}
                      eager={!featuredArticle && index < 2}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {!error && data && (
          <Pagination
            page={data.page}
            pages={data.pages}
            onChange={setPage}
            label="Stories pagination"
          />
        )}
      </section>

      <section className="container-page pb-16 sm:pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-12 text-paper-50 sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-16 lg:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-paper-50/10"
          />
          <div className="relative max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-clay-100">
              Your turn
            </p>
            <h2 className="mt-4 font-display text-4xl font-semibold tracking-[-0.02em] sm:text-5xl">
              Have a story worth keeping?
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-paper-100/70">
              Create a free account, bring your draft, and publish when it feels
              ready. Your words stay yours.
            </p>
          </div>
          <Link
            to={userInfo ? "/create" : "/signup"}
            className="btn relative mt-8 bg-paper-50 text-ink hover:bg-clay-100 lg:mt-0"
          >
            {userInfo ? "Open the editor" : "Join PenCraft"}
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
};

export default HomeScreen;
