import { Link } from "react-router-dom";
import { ArrowLeftIcon } from "../components/Icons";
import useDocumentTitle from "../hooks/useDocumentTitle";

const content = {
  privacy: {
    title: "Privacy Policy",
    intro:
      "This policy explains, in plain language, what PenCraft stores and why. It describes the application as implemented in this repository.",
    sections: [
      {
        heading: "What we store",
        paragraphs: [
          "When you create an account, we store your name, email address, a one-way hash of your password, your bio, and your profile photo path. We never store your password in readable form.",
          "When you publish a story, we store its title, summary, content, cover image path, author reference, and publication date. When you use the contact form, we store the name, email, subject, and message you submit.",
        ],
      },
      {
        heading: "Cookies",
        paragraphs: [
          "PenCraft uses one essential, HTTP-only cookie to keep you signed in. It is not used for advertising or cross-site tracking, and there are no third-party analytics scripts in the application.",
          "Your browser may also keep your basic profile details in local storage so the interface can show your signed-in state. Signing out clears that local copy and the session cookie.",
        ],
      },
      {
        heading: "How information is used",
        paragraphs: [
          "Account details are used to authenticate you, display your public author profile, and attribute stories to you. Your email address is not shown on public author pages. Contact messages are used only to respond to your inquiry.",
        ],
      },
      {
        heading: "Storage and security",
        paragraphs: [
          "Data is stored in the application's configured MongoDB database. Passwords are hashed with bcrypt, sessions use signed HTTP-only cookies, and uploaded images are size- and type-checked. No internet service can promise absolute security, so please avoid sending sensitive information in stories or contact messages.",
        ],
      },
      {
        heading: "Your choices",
        paragraphs: [
          "You can update your profile or remove your stories from your dashboard at any time. To request deletion of your account or a contact message, use the contact form and include enough detail for us to locate the record.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms of Use",
    intro:
      "These terms set out the simple agreement between you and PenCraft when you use this journal.",
    sections: [
      {
        heading: "Using PenCraft",
        paragraphs: [
          "You may read stories without an account. Publishing, editing, and profile features require registration. Keep your sign-in details private and tell us if you believe someone else has accessed your account.",
          "You must be old enough to enter a binding agreement in your jurisdiction to create an account.",
        ],
      },
      {
        heading: "Your writing",
        paragraphs: [
          "You keep ownership of the stories and images you publish. By posting, you give PenCraft permission to store, display, and distribute that content as part of operating the journal. You confirm that you have the right to share what you upload.",
        ],
      },
      {
        heading: "Community expectations",
        paragraphs: [
          "Write honestly and edit with care. Do not publish unlawful content, harass or threaten others, impersonate someone, distribute malware, or upload images you do not have permission to use. Do not attempt to access another writer's account or interfere with the service.",
        ],
      },
      {
        heading: "Moderation and availability",
        paragraphs: [
          "We may remove content or suspend accounts that violate these terms. PenCraft is provided as available, and features may change or experience interruptions. Stories reflect the views of their authors, not an official position of PenCraft.",
        ],
      },
      {
        heading: "Questions",
        paragraphs: [
          "If anything here is unclear, send a note through the contact page and we will do our best to explain.",
        ],
      },
    ],
  },
};

const LegalPage = ({ kind = "privacy" }) => {
  const page = content[kind] || content.privacy;
  useDocumentTitle(page.title);

  return (
    <div className="container-page max-w-3xl py-10 sm:py-16">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-ink-500 transition hover:text-clay-700"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Back to stories
      </Link>
      <div className="mt-8">
        <p className="eyebrow">PenCraft</p>
      </div>
      <h1 className="mt-3 font-display text-5xl font-semibold tracking-[-0.035em] text-ink">
        {page.title}
      </h1>
      <p className="mt-5 font-display text-xl italic leading-relaxed text-ink-600">
        {page.intro}
      </p>
      <div className="mt-10 space-y-9 border-t border-ink/10 pt-9">
        {page.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-2xl font-semibold text-ink">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph) => (
              <p
                key={paragraph.slice(0, 32)}
                className="mt-3 leading-relaxed text-ink-500"
              >
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
      <div className="mt-10 rounded-2xl border border-ink/10 bg-paper-100/60 p-6 text-sm leading-relaxed text-ink-500">
        Questions about this page?{" "}
        <Link
          to="/contact"
          className="font-semibold text-clay-700 underline decoration-clay-500/40 underline-offset-4"
        >
          Contact PenCraft
        </Link>
        .
      </div>
    </div>
  );
};

export default LegalPage;
