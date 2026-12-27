import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import ErrorState from "../../components/ErrorState";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ClockIcon,
  EditIcon,
  FileTextIcon,
  PlusIcon,
  UserIcon,
} from "../../components/Icons";
import { DashboardSkeleton } from "../../components/Skeletons";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { useGetArticleStatsQuery } from "../../slices/articleApiSlice";
import { formatDate, getErrorMessage } from "../../utils/format";

const greetingForHour = (hour) => {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

const Dashboard = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const { data, isLoading, error, refetch } = useGetArticleStatsQuery();
  useDocumentTitle("Dashboard");

  if (isLoading) return <DashboardSkeleton />;

  if (error || !data) {
    return (
      <ErrorState
        title="Your dashboard is unavailable"
        message={getErrorMessage(error, "We couldn't load your writing overview.")}
        onRetry={refetch}
      />
    );
  }

  const recentArticles = data.recentArticles || [];
  const latest = recentArticles[0];
  const firstName = userInfo?.name?.split(" ")[0] || "writer";
  const greeting = greetingForHour(new Date().getHours());
  const stats = [
    {
      label: "Stories on PenCraft",
      value: data.totalArticles.toLocaleString("en-US"),
      hint: "Across the whole journal",
      icon: FileTextIcon,
    },
    {
      label: "Your stories",
      value: data.myArticles.toLocaleString("en-US"),
      hint: "Published under your byline",
      icon: EditIcon,
    },
    {
      label: "Contributors",
      value: data.totalAuthors.toLocaleString("en-US"),
      hint: "Writers in the community",
      icon: UserIcon,
    },
    {
      label: "Latest story",
      value: latest ? formatDate(latest.timestamp, { short: true }) : "—",
      hint: latest?.title || "No stories yet",
      icon: ClockIcon,
      compact: true,
    },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-5xl">
            {greeting}, {firstName}.
          </h1>
          <p className="mt-2 text-ink-500">
            Here is what is happening in your writing room today.
          </p>
        </div>
        <Link to="/create" className="btn-primary shrink-0 self-start sm:self-auto">
          <PlusIcon className="h-4 w-4" />
          Write a story
        </Link>
      </header>

      <section aria-label="Journal overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, hint, icon: Icon, compact }) => (
          <div key={label} className="surface-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">
                {label}
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-paper-100 text-clay-700">
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p
              className={`mt-4 font-display font-semibold tracking-[-0.02em] text-ink ${
                compact ? "text-2xl leading-tight" : "text-4xl"
              }`}
            >
              {value}
            </p>
            <p className="mt-2 line-clamp-1 text-xs leading-relaxed text-ink-400">
              {hint}
            </p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="surface-card p-5 sm:p-6 lg:col-span-3">
          <div className="flex items-center justify-between gap-4 border-b border-ink/10 pb-4">
            <div>
              <p className="eyebrow">The journal</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-ink">
                Latest across PenCraft
              </h2>
            </div>
            <Link
              to="/"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-clay-700 transition hover:text-clay-600"
            >
              View all
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          {recentArticles.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-display text-2xl text-ink">Nothing published yet.</p>
              <p className="mt-2 text-sm text-ink-500">
                Your first story could be the one that starts it all.
              </p>
              <Link to="/create" className="btn-primary btn-sm mt-5">
                Start writing
              </Link>
            </div>
          ) : (
            <ol className="divide-y divide-ink/10">
              {recentArticles.map((article, index) => (
                <li key={article._id}>
                  <Link
                    to={`/article/view/${article._id}`}
                    className="group flex items-start gap-4 py-4 transition first:pt-5"
                  >
                    <span className="mt-0.5 font-display text-2xl leading-none text-clay-500/55">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-lg font-semibold leading-snug text-ink transition group-hover:text-clay-700">
                        {article.title}
                      </span>
                      <span className="mt-1 block text-xs text-ink-400">
                        {article.authorName} · {formatDate(article.timestamp, { short: true })}
                      </span>
                    </span>
                    <ArrowUpRightIcon className="mt-1 h-4 w-4 text-ink-400 transition group-hover:text-clay-700" />
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>

        <aside className="relative overflow-hidden rounded-2xl bg-ink p-6 text-paper-50 shadow-paper sm:p-7 lg:col-span-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full border border-paper-50/10"
          />
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay-100">
            Start something
          </p>
          <h2 className="relative mt-4 font-display text-3xl font-semibold leading-tight tracking-[-0.02em]">
            What are you noticing lately?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-paper-100/65">
            A small observation can become a generous piece of writing. Give
            the idea fifteen minutes and see where it goes.
          </p>
          <div className="relative mt-7 flex flex-col gap-3">
            <Link
              to="/create"
              className="btn bg-paper-50 text-ink hover:bg-clay-100"
            >
              Open the editor
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              to="/dashboard/articles"
              className="btn border border-paper-50/20 text-paper-50 hover:bg-paper-50/10"
            >
              Manage your stories
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Dashboard;
