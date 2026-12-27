import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import {
  EditIcon,
  FileTextIcon,
  PlusIcon,
  TrashIcon,
} from "../components/Icons";
import Pagination from "../components/Pagination";
import useDocumentTitle from "../hooks/useDocumentTitle";
import {
  useDeleteArticleMutation,
  useGetArticleByAuthorIdQuery,
} from "../slices/articleApiSlice";
import { formatDate, getErrorMessage } from "../utils/format";

const PAGE_SIZE = 8;

const StoryActions = ({ article, onDelete, className = "" }) => (
  <div className={`flex flex-wrap items-center gap-2 ${className}`}>
    <Link
      to={`/article/view/${article._id}`}
      className="btn-ghost btn-sm"
    >
      View
    </Link>
    <Link
      to={`/article/${article._id}/edit`}
      className="btn-secondary btn-sm"
      aria-label={`Edit ${article.title}`}
    >
      <EditIcon className="h-3.5 w-3.5" />
      Edit
    </Link>
    <button
      type="button"
      className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-clay-700 transition hover:bg-clay-50"
      onClick={() => onDelete(article)}
      aria-label={`Delete ${article.title}`}
    >
      <TrashIcon className="h-3.5 w-3.5" />
      Delete
    </button>
  </div>
);

const ArticleList = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);
  useDocumentTitle("Your stories");

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetArticleByAuthorIdQuery(
    { authorId: userInfo?._id, page, limit: PAGE_SIZE },
    { skip: !userInfo?._id }
  );
  const [deleteArticle, { isLoading: isDeleting }] = useDeleteArticleMutation();

  useEffect(() => {
    if (data && page > 1 && page > Math.max(data.pages, 1)) {
      setPage(Math.max(data.pages, 1));
    }
  }, [data, page]);

  const articles = data?.articles || [];

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;

    try {
      await deleteArticle(pendingDelete._id).unwrap();
      toast.success("Story deleted");
      setPendingDelete(null);
    } catch (deleteError) {
      toast.error(
        getErrorMessage(deleteError, "Unable to delete this story. Please try again.")
      );
    }
  };

  const changePage = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Your library</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-5xl">
            Your stories
          </h1>
          <p className="mt-2 text-ink-500">
            {data
              ? `${data.total} ${data.total === 1 ? "story" : "stories"} published under your name`
              : "Edit, revisit, or remove your published work."}
          </p>
        </div>
        <Link to="/create" className="btn-primary shrink-0 self-start sm:self-auto">
          <PlusIcon className="h-4 w-4" />
          Add a story
        </Link>
      </header>

      <div className="mt-8">
        {error ? (
          <ErrorState
            title="Your stories are temporarily out of reach"
            message={getErrorMessage(error, "We couldn't load your stories right now.")}
            onRetry={refetch}
          />
        ) : isLoading ? (
          <div role="status" aria-label="Loading your stories" className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="surface-card space-y-3 p-6">
                <div className="skeleton h-3 w-24" />
                <div className="skeleton h-7 w-2/3" />
                <div className="skeleton h-4 w-full" />
              </div>
            ))}
          </div>
        ) : articles.length === 0 ? (
          <EmptyState
            icon={<FileTextIcon />}
            title="Your shelf is waiting"
            description="You haven't published any stories yet. Bring a draft, an idea, or a question you can't shake."
            actionLabel="Write your first story"
            actionTo="/create"
          />
        ) : (
          <div className={isFetching ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <div className="hidden overflow-hidden rounded-2xl border border-ink/10 bg-white/70 shadow-paper md:block">
              <table className="w-full text-left">
                <thead className="border-b border-ink/10 bg-paper-100/65 text-[0.68rem] uppercase tracking-[0.16em] text-ink-500">
                  <tr>
                    <th scope="col" className="px-6 py-4 font-semibold">
                      Story
                    </th>
                    <th scope="col" className="px-4 py-4 font-semibold">
                      Published
                    </th>
                    <th scope="col" className="px-6 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {articles.map((article) => (
                    <tr key={article._id} className="align-top transition hover:bg-paper-50/80">
                      <td className="px-6 py-5">
                        <Link
                          to={`/article/view/${article._id}`}
                          className="font-display text-xl font-semibold leading-snug text-ink transition hover:text-clay-700"
                        >
                          {article.title}
                        </Link>
                        <p className="mt-1.5 line-clamp-2 max-w-xl text-sm leading-relaxed text-ink-500">
                          {article.summary}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-5 text-sm text-ink-500">
                        <time dateTime={article.timestamp}>
                          {formatDate(article.timestamp, { short: true })}
                        </time>
                      </td>
                      <td className="px-6 py-5">
                        <StoryActions
                          article={article}
                          onDelete={setPendingDelete}
                          className="justify-end"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-4 md:hidden">
              {articles.map((article) => (
                <article key={article._id} className="surface-card p-5">
                  <time
                    dateTime={article.timestamp}
                    className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-clay-700"
                  >
                    {formatDate(article.timestamp, { short: true })}
                  </time>
                  <h2 className="mt-2 font-display text-2xl font-semibold leading-tight text-ink">
                    <Link
                      to={`/article/view/${article._id}`}
                      className="transition hover:text-clay-700"
                    >
                      {article.title}
                    </Link>
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-500">
                    {article.summary}
                  </p>
                  <StoryActions
                    article={article}
                    onDelete={setPendingDelete}
                    className="mt-4 border-t border-ink/10 pt-4"
                  />
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {!error && data && (
        <Pagination
          page={data.page}
          pages={data.pages}
          onChange={changePage}
          label="Your stories pagination"
        />
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this story?"
        description={
          pendingDelete
            ? `“${pendingDelete.title}” will be removed from PenCraft permanently. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete story"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default ArticleList;
