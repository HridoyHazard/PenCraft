export const ArticleGridSkeleton = ({ count = 6, featured = false }) => (
  <div
    role="status"
    aria-label="Loading stories"
    className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
  >
    {featured && (
      <div className="grid gap-6 sm:col-span-2 lg:col-span-3 lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="skeleton aspect-[16/10] rounded-2xl lg:col-span-7" />
        <div className="space-y-4 lg:col-span-5">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton h-12 w-full" />
          <div className="skeleton h-12 w-4/5" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-3/4" />
        </div>
      </div>
    )}
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="space-y-4">
        <div className="skeleton aspect-[16/10] rounded-2xl" />
        <div className="skeleton h-3 w-24" />
        <div className="skeleton h-7 w-full" />
        <div className="skeleton h-7 w-2/3" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-4/5" />
      </div>
    ))}
  </div>
);

export const AuthorGridSkeleton = ({ count = 6 }) => (
  <div
    role="status"
    aria-label="Loading authors"
    className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3"
  >
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="surface-card overflow-hidden">
        <div className="skeleton aspect-[4/3] rounded-none" />
        <div className="space-y-3 p-6">
          <div className="skeleton h-7 w-2/3" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-4/5" />
        </div>
      </div>
    ))}
  </div>
);

export const DashboardSkeleton = () => (
  <div role="status" aria-label="Loading dashboard" className="space-y-8">
    <div className="space-y-3">
      <div className="skeleton h-4 w-28" />
      <div className="skeleton h-11 w-72 max-w-full" />
    </div>
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="surface-card space-y-4 p-6">
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-10 w-20" />
          <div className="skeleton h-3 w-32" />
        </div>
      ))}
    </div>
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="surface-card space-y-5 p-6 lg:col-span-3">
        <div className="skeleton h-7 w-44" />
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="skeleton h-14 w-full" />
        ))}
      </div>
      <div className="surface-card skeleton h-72 lg:col-span-2" />
    </div>
  </div>
);
