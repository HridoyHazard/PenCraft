import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import pen from "../assets/pen.svg";

const Footer = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-paper-100">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.6fr_1fr_1fr]">
        <div className="max-w-sm">
          <Link to="/" className="inline-flex items-center gap-2.5 rounded-lg">
            <img src={pen} alt="" className="h-9 w-9" width="36" height="36" />
            <span className="font-display text-2xl font-semibold text-paper-50">
              Pen<span className="italic text-clay-100">Craft</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-paper-200/70">
            A community journal for thoughtful essays, observations, and ideas.
            Write something true, publish it with care, and find readers who
            value the craft.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-paper-300/70">
            Explore
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/" className="text-paper-100/80 transition hover:text-white">
                Latest stories
              </Link>
            </li>
            <li>
              <Link to="/authors" className="text-paper-100/80 transition hover:text-white">
                Authors
              </Link>
            </li>
            <li>
              <Link to="/about" className="text-paper-100/80 transition hover:text-white">
                About PenCraft
              </Link>
            </li>
            <li>
              <Link to="/contact" className="text-paper-100/80 transition hover:text-white">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-paper-300/70">
            Your desk
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {userInfo ? (
              <>
                <li>
                  <Link to="/create" className="text-paper-100/80 transition hover:text-white">
                    Write a story
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="text-paper-100/80 transition hover:text-white">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/articles" className="text-paper-100/80 transition hover:text-white">
                    Your stories
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/profile" className="text-paper-100/80 transition hover:text-white">
                    Profile settings
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/signup" className="text-paper-100/80 transition hover:text-white">
                    Create an account
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="text-paper-100/80 transition hover:text-white">
                    Log in
                  </Link>
                </li>
                <li>
                  <Link to="/authors" className="text-paper-100/80 transition hover:text-white">
                    Meet the writers
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-paper-100/10">
        <div className="container-page flex flex-col gap-3 py-6 text-xs text-paper-200/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} PenCraft. Stories belong to their writers.</p>
          <div className="flex items-center gap-5">
            <Link to="/privacy" className="transition hover:text-paper-50">
              Privacy
            </Link>
            <Link to="/terms" className="transition hover:text-paper-50">
              Terms
            </Link>
            <Link to="/contact" className="transition hover:text-paper-50">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
