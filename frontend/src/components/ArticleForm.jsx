import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useUploadImageMutation } from "../slices/uploadApiSlice";
import { getErrorMessage } from "../utils/format";
import { validateImageFile } from "../utils/validation";
import { ImageIcon, UploadIcon } from "./Icons";
import Loader from "./Loader";
import SafeImage from "./SafeImage";

const ArticleForm = ({
  initialValues = { title: "", summary: "", content: "", image: "" },
  onSubmit,
  isSubmitting = false,
  submitLabel = "Publish story",
  cancelTo = "/dashboard/articles",
  cancelLabel = "Cancel",
}) => {
  const [title, setTitle] = useState(initialValues.title || "");
  const [summary, setSummary] = useState(initialValues.summary || "");
  const [content, setContent] = useState(initialValues.content || "");
  const [image, setImage] = useState(initialValues.image || "");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const fileInputRef = useRef(null);
  const [uploadImage, { isLoading: isUploading }] = useUploadImageMutation();

  const clearFieldError = (field) => {
    if (!errors[field]) return;
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      toast.error(validationError);
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await uploadImage(formData).unwrap();
      setImage(response.image);
      toast.success(response.message || "Image uploaded");
    } catch (error) {
      toast.error(getErrorMessage(error, "Image upload failed"));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (title.trim().length < 3) {
      nextErrors.title = "Title must be at least 3 characters";
    }
    if (summary.trim().length < 10) {
      nextErrors.summary = "Summary must be at least 10 characters";
    }
    if (content.trim().length < 20) {
      nextErrors.content = "Content must be at least 20 characters";
    }
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      document.getElementById(`article-${Object.keys(nextErrors)[0]}`)?.focus();
      return;
    }

    try {
      await onSubmit({
        title: title.trim(),
        summary: summary.trim(),
        content: content.trim(),
        image,
      });
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Unable to save your story. Please try again."
      );
      setFormError(message);
      toast.error(message);
    }
  };

  const isBusy = isSubmitting || isUploading;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-clay-500/25 bg-clay-50 px-4 py-3 text-sm font-medium text-clay-700"
        >
          {formError}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="space-y-6">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor="article-title" className="field-label">
                Title
              </label>
              <span className="text-xs text-ink-400" aria-hidden="true">
                {title.length}/160
              </span>
            </div>
            <input
              id="article-title"
              name="title"
              type="text"
              className={`input font-display text-xl ${errors.title ? "input-error" : ""}`}
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                clearFieldError("title");
              }}
              maxLength={160}
              placeholder="Give your story a clear, memorable title"
              required
              aria-invalid={errors.title ? "true" : undefined}
              aria-describedby={errors.title ? "article-title-error" : undefined}
            />
            {errors.title && (
              <p id="article-title-error" className="field-error" role="alert">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor="article-summary" className="field-label">
                Summary
              </label>
              <span className="text-xs text-ink-400" aria-hidden="true">
                {summary.length}/500
              </span>
            </div>
            <textarea
              id="article-summary"
              name="summary"
              rows={3}
              className={`input resize-y leading-relaxed ${errors.summary ? "input-error" : ""}`}
              value={summary}
              onChange={(event) => {
                setSummary(event.target.value);
                clearFieldError("summary");
              }}
              maxLength={500}
              placeholder="A short introduction that appears on story cards and search results"
              required
              aria-invalid={errors.summary ? "true" : undefined}
              aria-describedby={
                errors.summary ? "article-summary-error" : "article-summary-hint"
              }
            />
            {errors.summary ? (
              <p id="article-summary-error" className="field-error" role="alert">
                {errors.summary}
              </p>
            ) : (
              <p id="article-summary-hint" className="field-hint">
                One or two sentences work best.
              </p>
            )}
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor="article-content" className="field-label">
                Story
              </label>
              <span className="text-xs text-ink-400" aria-hidden="true">
                {content.length.toLocaleString("en-US")}/50,000
              </span>
            </div>
            <textarea
              id="article-content"
              name="content"
              rows={16}
              className={`input resize-y font-display text-[1.05rem] leading-8 ${errors.content ? "input-error" : ""}`}
              value={content}
              onChange={(event) => {
                setContent(event.target.value);
                clearFieldError("content");
              }}
              maxLength={50000}
              placeholder="Start writing. Leave a blank line between paragraphs."
              required
              aria-invalid={errors.content ? "true" : undefined}
              aria-describedby={
                errors.content ? "article-content-error" : "article-content-hint"
              }
            />
            {errors.content ? (
              <p id="article-content-error" className="field-error" role="alert">
                {errors.content}
              </p>
            ) : (
              <p id="article-content-hint" className="field-hint">
                Your words are published as plain text. Blank lines separate paragraphs.
              </p>
            )}
          </div>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-24 lg:self-start">
          <span className="field-label">
            Cover image{" "}
            <span className="font-normal text-ink-400">(optional)</span>
          </span>

          <div className="overflow-hidden rounded-2xl border border-dashed border-ink/20 bg-paper-100/70">
            {image ? (
              <div className="relative">
                <SafeImage
                  src={image}
                  alt="Article cover preview"
                  loading="eager"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 flex justify-end gap-2 bg-gradient-to-t from-ink/70 to-transparent p-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`btn btn-sm cursor-pointer bg-paper-50 text-ink hover:bg-paper-100 ${
                      isUploading ? "pointer-events-none opacity-60" : ""
                    }`}
                    disabled={isUploading}
                  >
                    <UploadIcon className="h-4 w-4" />
                    Replace
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm bg-clay-600 text-white hover:bg-clay-700"
                    onClick={() => setImage("")}
                    disabled={isUploading}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`flex w-full flex-col items-center justify-center px-5 py-10 text-center transition hover:bg-paper-100 ${
                  isUploading ? "pointer-events-none opacity-60" : ""
                }`}
                disabled={isUploading}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-paper-200 text-ink-600">
                  <ImageIcon />
                </span>
                <span className="mt-3 text-sm font-semibold text-ink">
                  Add a cover image
                </span>
                <span className="mt-1 text-xs leading-relaxed text-ink-500">
                  JPG, PNG, or WebP · up to 5 MB
                </span>
                <span className="btn-secondary btn-sm mt-4">Choose image</span>
              </button>
            )}
            <input
              ref={fileInputRef}
              id="article-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              aria-label="Upload cover image"
              onChange={handleUpload}
              disabled={isUploading}
              tabIndex={-1}
            />
          </div>

          {isUploading && (
            <p role="status" className="flex items-center gap-2 text-sm text-ink-500">
              <Loader label="Uploading image" /> Uploading image…
            </p>
          )}
          <p className="field-hint">
            Landscape images work best. Without one, PenCraft uses a calm
            editorial placeholder.
          </p>
        </aside>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-end">
        <Link to={cancelTo} className="btn-ghost justify-center">
          {cancelLabel}
        </Link>
        <button
          type="submit"
          className="btn-primary min-w-40"
          disabled={isBusy}
          aria-busy={isBusy}
        >
          {isBusy && <Loader label="Saving story" />}
          {isSubmitting
            ? "Saving…"
            : isUploading
              ? "Uploading…"
              : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default ArticleForm;
