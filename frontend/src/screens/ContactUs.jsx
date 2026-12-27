import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { ArrowRightIcon, CheckIcon } from "../components/Icons";
import Loader from "../components/Loader";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { useSendMessageMutation } from "../slices/contactApiSlice";
import { getErrorMessage } from "../utils/format";
import { validateEmail } from "../utils/validation";

const ContactUs = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const [searchParams] = useSearchParams();
  const subjectParam = searchParams.get("subject") || "";
  const [form, setForm] = useState({
    name: userInfo?.name || "",
    email: userInfo?.email || "",
    subject: subjectParam,
    message: "",
    website: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [sentMessage, setSentMessage] = useState("");
  const [sendMessage, { isLoading }] = useSendMessageMutation();

  useDocumentTitle("Contact");

  useEffect(() => {
    if (!subjectParam) return;
    setForm((current) => ({ ...current, subject: subjectParam }));
  }, [subjectParam]);

  const updateField = (field) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    if (sentMessage) setSentMessage("");
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: "" }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (form.name.trim().length < 2) {
      nextErrors.name = "Please enter your name";
    }
    if (!validateEmail(form.email)) {
      nextErrors.email = "Enter a valid email address";
    }
    if (form.subject.trim().length < 3) {
      nextErrors.subject = "Subject must be at least 3 characters";
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = "Message must be at least 10 characters";
    }
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    const nextErrors = validate();
    setErrors(nextErrors);

    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      document.getElementById(`contact-${firstError}`)?.focus();
      return;
    }

    try {
      const response = await sendMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        website: form.website,
      }).unwrap();
      setSentMessage(response.message || "Thanks for reaching out.");
      setForm((current) => ({
        ...current,
        subject: "",
        message: "",
        website: "",
      }));
      toast.success("Message sent");
    } catch (error) {
      const message = getErrorMessage(
        error,
        "We couldn't send your message. Please try again."
      );
      setFormError(message);
      toast.error(message);
    }
  };

  return (
    <>
      <section className="border-b border-ink/10 bg-paper-100/50">
        <div className="container-page py-12 sm:py-16">
          <p className="eyebrow">Contact</p>
          <div className="mt-4 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <h1 className="font-display text-5xl font-semibold leading-[0.98] tracking-[-0.035em] text-ink sm:text-6xl">
              Let&apos;s talk about{" "}
              <span className="font-normal italic text-clay-600">words.</span>
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-ink-500 sm:text-lg lg:justify-self-end">
              Questions, feedback, a story idea, or a note for a writer — send
              it our way. We read every message that arrives.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
          <div className="surface-card p-5 sm:p-8">
            {sentMessage && (
              <div
                role="status"
                className="mb-6 flex items-start gap-3 rounded-xl border border-moss-500/25 bg-moss-50 px-4 py-3.5 text-sm text-moss-700"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-moss-600 text-white">
                  <CheckIcon className="h-3 w-3" />
                </span>
                <div>
                  <p className="font-semibold">Message received</p>
                  <p className="mt-0.5 leading-relaxed">{sentMessage}</p>
                </div>
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-clay-500/25 bg-clay-50 px-4 py-3 text-sm font-medium text-clay-700"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="field-label">
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={updateField("name")}
                    maxLength={80}
                    required
                    aria-invalid={errors.name ? "true" : undefined}
                    aria-describedby={errors.name ? "contact-name-error" : undefined}
                    className={`input ${errors.name ? "input-error" : ""}`}
                    placeholder="Your name"
                  />
                  {errors.name && (
                    <p id="contact-name-error" className="field-error" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="field-label">
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={updateField("email")}
                    required
                    aria-invalid={errors.email ? "true" : undefined}
                    aria-describedby={errors.email ? "contact-email-error" : undefined}
                    className={`input ${errors.email ? "input-error" : ""}`}
                    placeholder="you@example.com"
                  />
                  {errors.email && (
                    <p id="contact-email-error" className="field-error" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="field-label">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={form.subject}
                  onChange={updateField("subject")}
                  maxLength={120}
                  required
                  aria-invalid={errors.subject ? "true" : undefined}
                  aria-describedby={errors.subject ? "contact-subject-error" : undefined}
                  className={`input ${errors.subject ? "input-error" : ""}`}
                  placeholder="What is this about?"
                />
                {errors.subject && (
                  <p id="contact-subject-error" className="field-error" role="alert">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor="contact-message" className="field-label">
                    Message
                  </label>
                  <span className="text-xs text-ink-400" aria-hidden="true">
                    {form.message.length}/3,000
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={7}
                  value={form.message}
                  onChange={updateField("message")}
                  maxLength={3000}
                  required
                  aria-invalid={errors.message ? "true" : undefined}
                  aria-describedby={
                    errors.message ? "contact-message-error" : "contact-message-hint"
                  }
                  className={`input resize-y leading-relaxed ${errors.message ? "input-error" : ""}`}
                  placeholder="Write your message here…"
                />
                {errors.message ? (
                  <p id="contact-message-error" className="field-error" role="alert">
                    {errors.message}
                  </p>
                ) : (
                  <p id="contact-message-hint" className="field-hint">
                    Include as much context as helps us understand.
                  </p>
                )}
              </div>

              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Leave this field empty</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={updateField("website")}
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-relaxed text-ink-400">
                  We use your email only to reply to this message.
                </p>
                <button
                  type="submit"
                  className="btn-primary min-w-36 shrink-0"
                  disabled={isLoading}
                  aria-busy={isLoading}
                >
                  {isLoading && <Loader label="Sending message" />}
                  {isLoading ? "Sending…" : "Send message"}
                  {!isLoading && <ArrowRightIcon className="h-4 w-4" />}
                </button>
              </div>
            </form>
          </div>

          <aside className="space-y-5">
            <div className="rounded-2xl bg-ink p-6 text-paper-50 shadow-paper">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay-100">
                A note for a writer?
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight">
                Tell them what their story meant to you.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-paper-100/65">
                Open any author&apos;s profile and choose “Get in touch” to start a
                message with their name already in the subject.
              </p>
              <Link
                to="/authors"
                className="btn mt-6 border border-paper-50/20 text-paper-50 hover:bg-paper-50/10"
              >
                Meet the authors
              </Link>
            </div>
            <div className="surface-card p-6">
              <p className="eyebrow">Before you write</p>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-500">
                <li>Be specific about the page or story you are referring to.</li>
                <li>Keep feedback kind, direct, and useful.</li>
                <li>Never include passwords or sensitive personal details.</li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
};

export default ContactUs;
