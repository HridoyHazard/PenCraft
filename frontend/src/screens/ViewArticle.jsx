import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import ErrorState from "../components/ErrorState";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  ClockIcon,
  CopyIcon,
  EditIcon,
} from "../components/Icons";
import { PageLoader } from "../components/Loader";
import SafeImage from "../components/SafeImage";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { useGetArticleByIdQuery } from "../slices/articleApiSlice";
import { formatDate, getErrorMessage, readingTime } from "../utils/format";

const ViewArticle = () => {
  const { id } = useParams();
  const { userInfo } = useSelector((state) => state.auth);
  const { data, isLoading, error, refetch } = useGetArticleByIdQuery(id);
  const [copied, setCopied] = useState(false);

  useDocumentTitle(data?.title || "Story");

  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  if (isLoading) return <PageLoader label="Loading story" />;

  if (error || !data) {
    return (
      <div className="container-page py-16">
        <ErrorState
          title="We couldn't find that story"
          message={getErrorMessage(error, "It may have been removed, or the link may be incorrect.")}
          onRetry={refetch}
        />
        <div className="mt-6 text-center">
          <Link to="/" className="btn-secondary">
            <ArrowLeftIcon className="h-4 w-4" />
            Back to all stories
          </Link>
        </div>
      </div>
    );
  }

  const paragraphs = data.content
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const isOwner = userInfo?._id === data.author;
  const shareUrl = window.location.href;
  const shareText = encodeURIComponent(data.title);
  const encodedUrl = encodeURIComponent(shareUrl);
  const shareLinks = [
    {
      label: "Share on X",
      shortLabel: "X",
      href: `https://x.com/intent/post?text=${shareText}&url=${encodedUrl}`,
    },
    {
      label: "Share on LinkedIn",
      shortLabel: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
    {
      label: "Share on Facebook",
      shortLabel: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
  ];

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = shareUrl;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const successful = document.execCommand("copy");
        textarea.remove();
        if (!successful) throw new Error("Copy failed");
      }
      setCopied(true);
      toast.success("Story link copied");
    } catch {
      toast.error("Couldn't copy the link. You can copy it from the address bar.");
    }
  };

  return (
    <article className="pb-16">
      <header className="container-page max-w-4xl pb-8 pt-10 sm:pt-14">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-500 transition hover:text-clay-700"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          All stories
        </Link>

        <div className="mt-8">
          <p className="eyebrow">Story</p>
        </div>
        <h1 className="mt-4 max-w-3xl font-display text-[2.65rem] font-semibold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl lg:text-[4.2rem]">
          {data.title}
        </h1>
        <p className="mt-6 max-w-2xl font-display text-xl italic leading-relaxed text-ink-600 sm:text-2xl">
          {data.summary}
        </p>

        <div className="mt-8 flex flex-col gap-4 border-y border-ink/10 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Link
              to={`/authors/${data.author}`}
              className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-paper-200 ring-1 ring-ink/10"
              aria-label={`View ${data.authorName}'s profile`}
            >
              <SafeImage
                src={data.authorAvatar}
                fallback="/images/avatar-default.svg"
                alt=""
                className="h-full w-full object-cover"
              />
            </Link>
            <div className="min-w-0">
              <Link
                to={`/authors/${data.author}`}
                className="text-sm font-semibold text-ink transition hover:text-clay-700"
              >
                {data.authorName}
              </Link>
              <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-400">
                <time dateTime={data.timestamp}>{formatDate(data.timestamp)}</time>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <ClockIcon className="h-3.5 w-3.5" />
                  {readingTime(data.content)} min read
                </span>
              </p>
            </div>
          </div>

          {isOwner && (
            <Link
              to={`/article/${data._id}/edit`}
              className="btn-secondary btn-sm self-start sm:self-auto"
            >
              <EditIcon className="h-4 w-4" />
              Edit story
            </Link>
          )}
        </div>
      </header>

      <figure className="container-page max-w-5xl">
        <div className="overflow-hidden rounded-2xl bg-paper-200 shadow-paper">
          <SafeImage
            src={data.image}
            alt={`Cover for ${data.title}`}
            loading="eager"
            fetchPriority="high"
            className="aspect-[16/9] w-full object-cover"
          />
        </div>
      </figure>

      <div className="container-page mt-10 grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_13rem] lg:gap-14">
        <div className="prose-editorial mx-auto w-full max-w-reading">
          {paragraphs.map((paragraph, index) => (
            <p key={`${index}-${paragraph.slice(0, 20)}`}>{paragraph}</p>
          ))}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-ink/10 bg-paper-100/65 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-500">
              Share this story
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-1">
              {shareLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-ink/10 bg-paper-50 px-3.5 py-2.5 text-sm font-medium text-ink-700 transition hover:border-clay-500 hover:text-clay-700"
                >
                  {link.shortLabel}
                  <ArrowUpRightIcon className="h-4 w-4" />
                </a>
              ))}
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center justify-between rounded-xl border border-ink/10 bg-paper-50 px-3.5 py-2.5 text-sm font-medium text-ink-700 transition hover:border-clay-500 hover:text-clay-700"
              >
                {copied ? "Link copied" : "Copy link"}
                {copied ? (
                  <CheckIcon className="h-4 w-4 text-moss-600" />
                ) : (
                  <CopyIcon className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="mt-5 border-t border-ink/10 pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-500">
                Written by
              </p>
              <Link
                to={`/authors/${data.author}`}
                className="mt-2 block font-display text-xl font-semibold text-ink transition hover:text-clay-700"
              >
                {data.authorName}
              </Link>
              <Link
                to={`/authors/${data.author}`}
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-clay-700 transition hover:text-clay-600"
              >
                More stories
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <footer className="container-page mt-16 max-w-5xl">
        <div className="flex flex-col gap-6 rounded-2xl border border-ink/10 bg-paper-100/70 px-6 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-9">
          <div>
            <p className="eyebrow">Keep reading</p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ink">
              Discover more from the journal
            </h2>
          </div>
          <Link to="/" className="btn-primary shrink-0 self-start sm:self-auto">
            Back to all stories
          </Link>
        </div>
      </footer>
    </article>
  );
};

export default ViewArticle;
