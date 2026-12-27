import { Link } from "react-router-dom";
import { formatDate } from "../utils/format";
import SafeImage from "./SafeImage";

const ArticleCard = ({ article, featured = false, eager = false }) => {
  const {
    _id,
    title,
    summary,
    image,
    author,
    authorName,
    authorAvatar,
    timestamp,
  } = article;
  const articlePath = `/article/view/${_id}`;

  return (
    <article
      className={
        featured
          ? "group grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-10"
          : "group flex h-full flex-col"
      }
    >
      <Link
        to={articlePath}
        tabIndex={-1}
        aria-hidden="true"
        className={`relative block overflow-hidden rounded-2xl bg-paper-200 ${
          featured
            ? "aspect-[16/10] shadow-paper lg:col-span-7"
            : "aspect-[16/10]"
        }`}
      >
        <SafeImage
          src={image}
          alt=""
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.035]"
        />
        {featured && (
          <span className="absolute left-4 top-4 rounded-full bg-paper-50/95 px-3 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-ink shadow-sm backdrop-blur">
            Featured story
          </span>
        )}
      </Link>

      <div className={featured ? "lg:col-span-5" : "flex flex-1 flex-col pt-5"}>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-clay-700">
          {formatDate(timestamp, { short: true })}
        </p>
        <h3
          className={
            featured
              ? "mt-3 font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[2.75rem]"
              : "mt-3 font-display text-[1.55rem] font-semibold leading-[1.15] tracking-[-0.015em] text-ink"
          }
        >
          <Link
            to={articlePath}
            className="decoration-clay-500/50 decoration-1 underline-offset-4 transition group-hover:text-clay-700 group-hover:underline"
          >
            {title}
          </Link>
        </h3>
        <p
          className={
            featured
              ? "mt-4 text-base leading-relaxed text-ink-500 sm:text-lg"
              : "mt-3 line-clamp-3 text-sm leading-relaxed text-ink-500"
          }
        >
          {summary}
        </p>

        <div
          className={`flex items-center gap-3 ${
            featured ? "mt-7" : "mt-auto pt-6"
          }`}
        >
          <Link
            to={`/authors/${author}`}
            className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-paper-200 ring-1 ring-ink/10"
            aria-label={`View ${authorName}'s profile`}
          >
            <SafeImage
              src={authorAvatar}
              fallback="/images/avatar-default.svg"
              alt=""
              className="h-full w-full object-cover"
            />
          </Link>
          <div className="min-w-0">
            <Link
              to={`/authors/${author}`}
              className="block truncate text-sm font-semibold text-ink transition hover:text-clay-700"
            >
              {authorName}
            </Link>
            <span className="text-xs text-ink-400">Contributor</span>
          </div>
        </div>
      </div>
    </article>
  );
};

export default ArticleCard;
