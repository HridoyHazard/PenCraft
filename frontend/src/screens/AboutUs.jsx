import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowRightIcon } from "../components/Icons";
import useDocumentTitle from "../hooks/useDocumentTitle";
import aboutImage from "../assets/about.webp";

const values = [
  {
    number: "01",
    title: "Craft over noise",
    text: "No endless feeds or vanity counters. Just a clean page, your words, and readers who arrived ready to pay attention.",
  },
  {
    number: "02",
    title: "Your words stay yours",
    text: "You decide what to publish, when to revise it, and when to take it down. PenCraft is a place to share your work, not a place that owns it.",
  },
  {
    number: "03",
    title: "Read generously",
    text: "Behind every story is a person trying to make sense of something. We ask contributors to write honestly and readers to respond with care.",
  },
];

const AboutUs = () => {
  const { userInfo } = useSelector((state) => state.auth);
  useDocumentTitle("About");

  return (
    <>
      <section className="border-b border-ink/10">
        <div className="container-page py-14 sm:py-20 lg:py-24">
          <p className="eyebrow">About PenCraft</p>
          <h1 className="mt-5 max-w-4xl font-display text-[3.1rem] font-semibold leading-[0.98] tracking-[-0.04em] text-ink sm:text-7xl">
            A quieter place to write — and to be{" "}
            <span className="font-normal italic text-clay-600">read.</span>
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-ink-500 sm:text-xl">
            PenCraft is a community journal for essays, observations, and ideas.
            It exists for the pieces that do not fit in a status update: the
            ones that need a little room to unfold.
          </p>
        </div>
      </section>

      <section className="container-page py-14 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <figure className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl bg-paper-200 shadow-paper">
              <img
                src={aboutImage}
                alt="A writer's desk with an open notebook, pen, and a cup of coffee"
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <figcaption className="mt-3 text-xs leading-relaxed text-ink-400">
              Good writing rarely arrives all at once. It is noticed, shaped,
              and returned to.
            </figcaption>
          </figure>

          <div className="space-y-5 lg:col-span-6 lg:col-start-7">
            <p className="eyebrow">Why we built it</p>
            <h2 className="font-display text-4xl font-semibold leading-tight tracking-[-0.025em] text-ink sm:text-5xl">
              Some thoughts deserve more than a scroll.
            </h2>
            <p className="text-base leading-relaxed text-ink-500 sm:text-lg">
              Most of the internet is built to move you along quickly. PenCraft
              moves in the other direction. It gives a story a proper title, a
              considered cover, and enough white space to be read slowly.
            </p>
            <p className="text-base leading-relaxed text-ink-500 sm:text-lg">
              Writers get a straightforward editor and a home for their work.
              Readers get a journal they can browse by story or by author,
              without an algorithm deciding what deserves their attention.
            </p>
            <p className="font-display text-2xl italic leading-snug text-ink-700">
              If you have been carrying an idea around, this page is an
              invitation to set it down.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-ink/10 bg-paper-100/60">
        <div className="container-page py-14 sm:py-20">
          <p className="eyebrow">What we value</p>
          <h2 className="mt-3 max-w-2xl font-display text-4xl font-semibold tracking-[-0.025em] text-ink sm:text-5xl">
            Three simple promises.
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
            {values.map((value) => (
              <article
                key={value.number}
                className="border-t-2 border-ink pt-5"
              >
                <span className="font-display text-lg italic text-clay-600">
                  {value.number}
                </span>
                <h3 className="mt-3 font-display text-2xl font-semibold text-ink">
                  {value.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-500 sm:text-base">
                  {value.text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14 sm:py-20">
        <div className="flex flex-col gap-7 rounded-3xl bg-ink px-6 py-10 text-paper-50 sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:px-14 lg:py-14">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-clay-100">
              Pull up a chair
            </p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.02em] sm:text-5xl">
              Read a while, or add your voice.
            </h2>
            <p className="mt-3 leading-relaxed text-paper-100/70">
              Every writer here started with a blank page. Open yours.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to={userInfo ? "/create" : "/signup"}
              className="btn bg-paper-50 text-ink hover:bg-clay-100"
            >
              {userInfo ? "Write a story" : "Join PenCraft"}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              to="/"
              className="btn border border-paper-50/25 text-paper-50 hover:bg-paper-50/10"
            >
              Browse stories
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default AboutUs;
