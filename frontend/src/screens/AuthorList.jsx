import AuthorCard from "../components/AuthorCard";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import { UserIcon } from "../components/Icons";
import { AuthorGridSkeleton } from "../components/Skeletons";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { useGetUsersQuery } from "../slices/usersApiSlice";
import { getErrorMessage } from "../utils/format";

const AuthorList = () => {
  const { data: users = [], isLoading, error, refetch } = useGetUsersQuery();
  useDocumentTitle("Authors");

  return (
    <>
      <section className="border-b border-ink/10 bg-paper-100/50">
        <div className="container-page py-12 sm:py-16 lg:py-20">
          <p className="eyebrow">The people behind the pages</p>
          <div className="mt-4 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <h1 className="font-display text-5xl font-semibold leading-[0.98] tracking-[-0.035em] text-ink sm:text-6xl">
              Writers to <span className="font-normal italic text-clay-600">follow.</span>
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-ink-500 sm:text-lg lg:justify-self-end">
              Every contributor brings a distinct way of seeing. Meet the
              people sharing essays, observations, and ideas on PenCraft.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        {error ? (
          <ErrorState
            title="The author directory is unavailable"
            message={getErrorMessage(error, "We couldn't load the authors right now.")}
            onRetry={refetch}
          />
        ) : isLoading ? (
          <AuthorGridSkeleton />
        ) : users.length === 0 ? (
          <EmptyState
            icon={<UserIcon />}
            title="No authors yet"
            description="The first contributor is only one sign-up away."
            actionLabel="Join PenCraft"
            actionTo="/signup"
          />
        ) : (
          <>
            <p className="mb-7 text-sm text-ink-500" role="status">
              {users.length} {users.length === 1 ? "contributor" : "contributors"}
            </p>
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {users.map((author) => (
                <AuthorCard key={author._id} author={author} />
              ))}
            </div>
          </>
        )}
      </section>
    </>
  );
};

export default AuthorList;
