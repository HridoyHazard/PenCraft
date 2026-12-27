import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import pen from "../assets/pen.svg";
import { logout } from "../slices/authSlice";
import { useLogoutMutation } from "../slices/usersApiSlice";
import { getErrorMessage } from "../utils/format";
import {
  ChevronDownIcon,
  CloseIcon,
  FileTextIcon,
  LayoutIcon,
  LogOutIcon,
  MenuIcon,
  PlusIcon,
  UserIcon,
} from "./Icons";
import SafeImage from "./SafeImage";

const primaryLinks = [
  { to: "/", label: "Home", end: true },
  { to: "/authors", label: "Authors" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const Navbar = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [logoutApiCall, { isLoading: isLoggingOut }] = useLogoutMutation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!userInfo) {
      setMobileOpen(false);
      setUserMenuOpen(false);
    }
  }, [userInfo]);

  useEffect(() => {
    if (!userMenuOpen) return undefined;

    const handlePointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setUserMenuOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [userMenuOpen]);

  const handleLogout = async () => {
    try {
      await logoutApiCall().unwrap();
      dispatch(logout());
      setMobileOpen(false);
      setUserMenuOpen(false);
      toast.success("Signed out");
      navigate("/");
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Unable to sign out right now. Please try again.")
      );
    }
  };

  const desktopLinkClass = ({ isActive }) =>
    `nav-link ${isActive ? "text-ink" : ""}`;
  const mobileLinkClass = ({ isActive }) =>
    `block rounded-xl px-4 py-3 text-base font-medium transition ${
      isActive
        ? "bg-ink text-paper-50"
        : "text-ink-700 hover:bg-paper-100"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper-50/90 backdrop-blur-md">
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg"
          aria-label="PenCraft home"
        >
          <img src={pen} alt="" className="h-9 w-9" width="36" height="36" />
          <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
            Pen<span className="italic text-clay-600">Craft</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {primaryLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={desktopLinkClass}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {userInfo ? (
            <>
              <Link to="/create" className="btn-ghost">
                <PlusIcon className="h-4 w-4" />
                Write
              </Link>
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full border border-ink/15 bg-white/60 py-1.5 pl-1.5 pr-3 text-sm font-semibold text-ink transition hover:border-ink/35 hover:bg-white"
                  onClick={() => setUserMenuOpen((open) => !open)}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="menu"
                  aria-controls="user-menu"
                >
                  <SafeImage
                    src={userInfo.avatar}
                    fallback="/images/avatar-default.svg"
                    alt=""
                    className="h-8 w-8 rounded-full object-cover"
                  />
                  <span className="max-w-[8rem] truncate">{userInfo.name}</span>
                  <ChevronDownIcon
                    className={`h-4 w-4 text-ink-500 transition ${
                      userMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {userMenuOpen && (
                  <div
                    id="user-menu"
                    role="menu"
                    className="animate-rise absolute right-0 mt-2 w-60 rounded-2xl border border-ink/10 bg-paper-50 p-2 shadow-lift"
                  >
                    <div className="border-b border-ink/10 px-3 pb-3 pt-2">
                      <p className="truncate text-sm font-semibold text-ink">
                        {userInfo.name}
                      </p>
                      <p className="truncate text-xs text-ink-400">
                        {userInfo.email}
                      </p>
                    </div>
                    <Link
                      to="/dashboard"
                      role="menuitem"
                      className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-700 transition hover:bg-paper-100 hover:text-ink"
                    >
                      <LayoutIcon className="h-4 w-4" />
                      Dashboard
                    </Link>
                    <Link
                      to="/dashboard/articles"
                      role="menuitem"
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-700 transition hover:bg-paper-100 hover:text-ink"
                    >
                      <FileTextIcon className="h-4 w-4" />
                      Your stories
                    </Link>
                    <Link
                      to="/dashboard/profile"
                      role="menuitem"
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-700 transition hover:bg-paper-100 hover:text-ink"
                    >
                      <UserIcon className="h-4 w-4" />
                      Profile settings
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-clay-700 transition hover:bg-clay-50 disabled:opacity-60"
                    >
                      <LogOutIcon className="h-4 w-4" />
                      {isLoggingOut ? "Signing out…" : "Sign out"}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">
                Log in
              </Link>
              <Link to="/signup" className="btn-primary">
                Join PenCraft
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="icon-btn md:hidden"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav"
          className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-ink/10 bg-paper-50 md:hidden"
        >
          <nav aria-label="Mobile" className="container-page flex flex-col gap-1 py-4">
            {primaryLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={mobileLinkClass}
              >
                {link.label}
              </NavLink>
            ))}

            <div className="my-3 border-t border-ink/10" />

            {userInfo ? (
              <>
                <div className="mb-2 flex items-center gap-3 px-2 py-2">
                  <SafeImage
                    src={userInfo.avatar}
                    fallback="/images/avatar-default.svg"
                    alt=""
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {userInfo.name}
                    </p>
                    <p className="truncate text-xs text-ink-400">
                      {userInfo.email}
                    </p>
                  </div>
                </div>
                <Link to="/create" className="btn-primary mb-2 w-full">
                  <PlusIcon className="h-4 w-4" />
                  Write a story
                </Link>
                <Link to="/dashboard" className={mobileLinkClass({ isActive: false })}>
                  Dashboard
                </Link>
                <Link
                  to="/dashboard/articles"
                  className={mobileLinkClass({ isActive: false })}
                >
                  Your stories
                </Link>
                <Link
                  to="/dashboard/profile"
                  className={mobileLinkClass({ isActive: false })}
                >
                  Profile settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="mt-2 flex items-center gap-2 rounded-xl px-4 py-3 text-left text-base font-medium text-clay-700 transition hover:bg-clay-50 disabled:opacity-60"
                >
                  <LogOutIcon />
                  {isLoggingOut ? "Signing out…" : "Sign out"}
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link to="/login" className="btn-secondary justify-center">
                  Log in
                </Link>
                <Link to="/signup" className="btn-primary justify-center">
                  Join PenCraft
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
