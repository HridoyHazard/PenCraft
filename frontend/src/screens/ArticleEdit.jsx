import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import ArticleForm from "../components/ArticleForm";
import ErrorState from "../components/ErrorState";
import { ArrowLeftIcon } from "../components/Icons";
import { PageLoader } from "../components/Loader";
import useDocumentTitle from "../hooks/useDocumentTitle";
import {
  useGetArticleByIdQuery,
  useUpdateArticleMutation,
} from "../slices/articleApiSlice";
import { getErrorMessage } from "../utils/format";

const ArticleEdit = () => {
  const { id: articleId } = useParams();
  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const {
    data: article,
    isLoading,
    error,
    refetch,
  } = useGetArticleByIdQuery(articleId);
  const [updateArticle, { isLoading: isUpdating }] = useUpdateArticleMutation();

  useDocumentTitle(article ? `Edit: ${article.title}` : "Edit story");

  if (isLoading) return <PageLoader label="Loading story editor" />;

  if (error || !article) {
    return (
      <div className="container-page max-w-3xl py-14">
        <ErrorState
          title="We couldn't open this story"
          message={getErrorMessage(error, "It may have been removed, or the link may be incorrect.")}
          onRetry={refetch}
        />
        <div className="mt-6 text-center">
          <Link to="/dashboard/articles" className="btn-secondary">
            <ArrowLeftIcon className="h-4 w-4" />
            Back to your stories
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = userInfo?._id === article.author;

  if (!isOwner) {
    return (
      <div className="container-page max-w-3xl py-14">
        <div className="surface-card p-8 text-center">
          <p className="eyebrow">Private editor</p>
          <h1 className="mt-3 font-display text-4xl font-semibold text-ink">
            This story belongs to another writer.
          </h1>
          <p className="mx-auto mt-3 max-w-lg leading-relaxed text-ink-500">
            Only the author can edit a story. You can still read and share it.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to={`/article/view/${article._id}`} className="btn-primary">
              Read the story
            </Link>
            <Link to="/dashboard/articles" className="btn-secondary">
              Your stories
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (values) => {
    await updateArticle({ id: article._id, ...values }).unwrap();
    toast.success("Story updated");
    navigate(`/article/view/${article._id}`);
  };

  return (
    <div className="min-h-[calc(100dvh-4.5rem)] bg-paper-100/40">
      <div className="container-page max-w-5xl py-8 sm:py-12">
        <Link
          to={`/article/view/${article._id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-500 transition hover:text-clay-700"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to story
        </Link>

        <header className="mt-7">
          <p className="eyebrow">Edit story</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.035em] text-ink sm:text-5xl">
            Refine your words.
          </h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-ink-500">
            Make the changes you need, then save. Your story keeps its original
            publication date.
          </p>
        </header>

        <div className="surface-card mt-8 p-5 sm:p-8">
          <ArticleForm
            key={article._id}
            initialValues={{
              title: article.title || "",
              summary: article.summary || "",
              content: article.content || "",
              image: article.image || "",
            }}
            onSubmit={handleSubmit}
            isSubmitting={isUpdating}
            submitLabel="Save changes"
            cancelTo={`/article/view/${article._id}`}
          />
        </div>
      </div>
    </div>
  );
};

export default ArticleEdit;
