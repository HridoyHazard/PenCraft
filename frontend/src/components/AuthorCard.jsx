import { Link } from "react-router-dom";
import { ArrowUpRightIcon } from "./Icons";
import SafeImage from "./SafeImage";

const AuthorCard = ({ author }) => (
  <Link
    to={`/authors/${author._id}`}
    className="group block h-full rounded-2xl focus-visible:ring-offset-4"
  >
    <article className="surface-card flex h-full flex-col overflow-hidden transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lift">
      <div className="aspect-[4/3] overflow-hidden bg-paper-200">
        <SafeImage
          src={author.avatar}
          fallback="/images/avatar-default.svg"
          alt={`Portrait of ${author.name}`}
          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold leading-tight text-ink transition group-hover:text-clay-700">
            {author.name}
          </h2>
          <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink-600 transition group-hover:border-clay-500 group-hover:bg-clay-500 group-hover:text-white">
            <ArrowUpRightIcon className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-500">
          {author.bio || "This writer has not added a bio yet."}
        </p>
        <span className="mt-auto pt-6 text-xs font-semibold uppercase tracking-[0.16em] text-clay-700">
          Read their stories
        </span>
      </div>
    </article>
  </Link>
);

export default AuthorCard;
