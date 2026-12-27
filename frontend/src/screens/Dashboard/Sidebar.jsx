import { Link, NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  FileTextIcon,
  LayoutIcon,
  PlusIcon,
  UserIcon,
} from "../../components/Icons";
import SafeImage from "../../components/SafeImage";

const links = [
  {
    to: "/dashboard",
    label: "Overview",
    shortLabel: "Overview",
    icon: LayoutIcon,
    end: true,
  },
  {
    to: "/dashboard/articles",
    label: "Your stories",
    shortLabel: "Stories",
    icon: FileTextIcon,
  },
  {
    to: "/dashboard/profile",
    label: "Profile settings",
    shortLabel: "Profile",
    icon: UserIcon,
  },
];

const Sidebar = () => {
  const { userInfo } = useSelector((state) => state.auth);

  return (
    <>
      <nav
        aria-label="Dashboard sections"
        className="mb-7 flex gap-2 overflow-x-auto pb-1 lg:hidden"
      >
        {links.map(({ to, shortLabel, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-ink text-paper-50"
                  : "border border-ink/10 bg-paper-50 text-ink-600 hover:border-ink/30 hover:text-ink"
              }`
            }
          >
            <Icon className="h-4 w-4" />
            {shortLabel}
          </NavLink>
        ))}
      </nav>

      <aside className="hidden lg:block">
        <div className="surface-card sticky top-24 p-4">
          <p className="px-3 pb-2 pt-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-ink-400">
            Your writing room
          </p>
          <nav aria-label="Dashboard" className="space-y-1">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? "bg-ink text-paper-50 shadow-sm"
                      : "text-ink-600 hover:bg-paper-100 hover:text-ink"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-5 border-t border-ink/10 px-1 pt-5">
            <div className="flex items-center gap-3 px-2">
              <SafeImage
                src={userInfo?.avatar}
                fallback="/images/avatar-default.svg"
                alt=""
                className="h-10 w-10 rounded-full object-cover ring-1 ring-ink/10"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {userInfo?.name}
                </p>
                <p className="truncate text-xs text-ink-400">{userInfo?.email}</p>
              </div>
            </div>
            <Link to="/create" className="btn-primary btn-sm mt-4 w-full">
              <PlusIcon className="h-4 w-4" />
              New story
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
