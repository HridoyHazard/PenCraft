import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import ArticleForm from "../components/ArticleForm";
import { ArrowLeftIcon } from "../components/Icons";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { useCreateArticleMutation } from "../slices/articleApiSlice";

const CreateArticle = () => {
  const navigate = useNavigate();
  const [createArticle, { isLoading }] = useCreateArticleMutation();
  useDocumentTitle("Write a story");

  const handleSubmit = async (values) => {
    const created = await createArticle(values).unwrap();
    toast.success("Your story is live");
    navigate(`/article/view/${created._id}`);
  };

  return (
    <div className="min-h-[calc(100dvh-4.5rem)] bg-paper-100/40">
      <div className="container-page max-w-5xl py-8 sm:py-12">
        <Link
          to="/dashboard/articles"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-500 transition hover:text-clay-700"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to your stories
        </Link>

        <header className="mt-7">
          <p className="eyebrow">New story</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.035em] text-ink sm:text-5xl">
            Write something worth keeping.
          </h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-ink-500">
            Start with the title, add a short summary, then let the draft take
            shape. You can return to edit it at any time.
          </p>
        </header>

        <div className="surface-card mt-8 p-5 sm:p-8">
          <ArticleForm
            onSubmit={handleSubmit}
            isSubmitting={isLoading}
            submitLabel="Publish story"
            cancelTo="/dashboard/articles"
          />
        </div>
      </div>
    </div>
  );
};

export default CreateArticle;
