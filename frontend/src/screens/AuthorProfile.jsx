import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import ArticleCard from "../components/ArticleCard";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import { ArrowLeftIcon, EditIcon, FileTextIcon } from "../components/Icons";
import { PageLoader } from "../components/Loader";
import Pagination from "../components/Pagination";
import SafeImage from "../components/SafeImage";
import { ArticleGridSkeleton } from "../components/Skeletons";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { useGetArticleByAuthorIdQuery } from "../slices/articleApiSlice";
import { useGetUserByIdQuery } from "../slices/usersApiSlice";
import { getErrorMessage } from "../utils/format";

const PAGE_SIZE = 6;

const AuthorProfile = () => {
  const { id: userId } = useParams();
  const { userInfo } = useSelector((state) => state.auth);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [userId]);

  const {
    data: author,
    isLoading,
    error,
    refetch,
  } = useGetUserByIdQuery(userId);
  const {
    data: articleData,
    isLoading: isLoadingArticles,
    isFetching: isFetchingArticles,
    error: articlesError,
    refetch: refetchArticles,
  } = useGetArticleByAuthorIdQuery(
    { authorId: userId, page, limit: PAGE_SIZE },
    { skip: !userId }
  );

  useDocumentTitle(author ? `${author.name} · Author` : "Author");

  if (isLoading) return <PageLoader label="Loading author profile" />;

  if (error || !author) {
    return (
      <div className="container-page py-16">
        <ErrorState
          title="We couldn't find that author"
          message={getErrorMessage(error, "This author may no longer be available.")}
          onRetry={refetch}
        />
        <div className="mt-6 text-center">
          <Link to="/authors" className="btn-secondary">
            <ArrowLeftIcon className="h-4 w-4" />
            Browse all authors
          </Link>
        </div>
      </div>
    );
  }

  const articles = articleData?.articles || [];
  const isOwnProfile = userInfo?._id === author._id;
  const totalStories = articleData?.total ?? 0;

  const changePage = (nextPage) => {
    setPage(nextPage);
    document
      .getElementById("author-works")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <section className="border-b border-ink/10 bg-paper-100/55">
        <div className="container-page py-10 sm:py-14">
          <Link
            to="/authors"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-ink-500 transition hover:text-clay-700"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            All authors
          </Link>

          <div className="flex flex-col gap-7 sm:flex-row sm:items-center sm:gap-9">
            <SafeImage
              src={author.avatar}
              fallback="/images/avatar-default.svg"
              alt={`Portrait of ${author.name}`}
              loading="eager"
              className="h-36 w-36 shrink-0 rounded-2xl object-cover shadow-paper ring-1 ring-ink/10 sm:h-44 sm:w-44"
            />
            <div className="min-w-0">
              <p className="eyebrow">Contributing writer</p>
              <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-5xl">
                {author.name}
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-500 sm:text-lg">
                {author.bio || "This writer has not added a bio yet."}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to={`/contact?subject=${encodeURIComponent(`A note for ${author.name}`)}`}
                  className="btn-primary"
                >
                  Get in touch
                </Link>
                {isOwnProfile && (
                  <Link to="/dashboard/profile" className="btn-secondary">
                    <EditIcon className="h-4 w-4" />
                    Edit profile
                  </Link>
                )}
                {!isLoadingArticles && (
                  <span className="ml-1 text-sm text-ink-500">
                    {totalStories} {totalStories === 1 ? "story" : "stories"}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="author-works" className="container-page scroll-mt-24 py-12 sm:py-16">
        <div className="flex items-end justify-between gap-4 border-b border-ink/15 pb-6">
          <div>
            <p className="eyebrow">Selected work</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.025em] text-ink">
              Stories by {author.name.split(" ")[0]}
            </h2>
          </div>
        </div>

        <div className="mt-9">
          {articlesError ? (
            <ErrorState
              title="Stories are temporarily out of reach"
              message={getErrorMessage(articlesError, "We couldn't load this author's stories.")}
              onRetry={refetchArticles}
            />
          ) : isLoadingArticles ? (
            <ArticleGridSkeleton />
          ) : articles.length === 0 ? (
            <EmptyState
              icon={<FileTextIcon />}
              title="No stories published yet"
              description={
                isOwnProfile
                  ? "Your byline is ready when you are. Share your first story."
                  : `${author.name} hasn't published a story yet. Check back soon.`
              }
              actionLabel={isOwnProfile ? "Write a story" : undefined}
              actionTo={isOwnProfile ? "/create" : undefined}
            />
          ) : (
            <div
              className={`grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 ${
                isFetchingArticles ? "opacity-60" : ""
              } transition-opacity`}
            >
              {articles.map((article) => (
                <ArticleCard key={article._id} article={article} />
              ))}
            </div>
          )}
        </div>

        {!articlesError && articleData && (
          <Pagination
            page={articleData.page}
            pages={articleData.pages}
            onChange={changePage}
            label="Author stories pagination"
          />
        )}
      </section>
    </>
  );
};

export default AuthorProfile;
