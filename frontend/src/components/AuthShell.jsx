import { Link } from "react-router-dom";
import { CheckIcon } from "./Icons";

const benefits = [
  "Publish your own stories in minutes",
  "Keep full ownership of your words",
  "Join a community of thoughtful readers",
];

const AuthShell = ({ eyebrow, title, intro, children, footer }) => (
  <section className="bg-paper-50">
    <div className="container-page py-8 lg:py-14">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-ink/10 bg-white/70 shadow-lift lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative hidden flex-col justify-between overflow-hidden bg-ink p-10 text-paper-50 lg:flex xl:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-paper-50/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-clay-500/30"
          />

          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-clay-100">
              The PenCraft journal
            </p>
            <blockquote className="mt-8 font-display text-4xl font-medium italic leading-[1.12] tracking-[-0.02em]">
              “Writing is the quiet act of paying attention.”
            </blockquote>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-paper-100/65">
              Bring a half-formed thought, a memory, or an argument you cannot
              stop making. Give it a little shape and share it.
            </p>
          </div>

          <ul className="relative mt-12 space-y-3.5 text-sm text-paper-100/85">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-clay-500 text-white">
                  <CheckIcon className="h-3 w-3" />
                </span>
                {benefit}
              </li>
            ))}
          </ul>
        </div>

        <div className="p-6 sm:p-10 lg:p-12 xl:p-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay-700">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-500 sm:text-base">
            {intro}
          </p>

          <div className="mt-8">{children}</div>

          {footer && (
            <div className="mt-7 border-t border-ink/10 pt-6 text-sm text-ink-500">
              {footer}
            </div>
          )}

          <p className="mt-6 text-xs leading-relaxed text-ink-400">
            By continuing, you agree to our{" "}
            <Link to="/terms" className="font-medium text-ink-600 underline underline-offset-2 hover:text-clay-700">
              Terms
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="font-medium text-ink-600 underline underline-offset-2 hover:text-clay-700">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  </section>
);

export default AuthShell;
