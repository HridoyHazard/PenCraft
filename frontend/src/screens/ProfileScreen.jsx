import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import ErrorState from "../components/ErrorState";
import { ArrowUpRightIcon, UploadIcon } from "../components/Icons";
import { PageLoader } from "../components/Loader";
import PasswordInput from "../components/PasswordInput";
import SafeImage from "../components/SafeImage";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { setCredentials } from "../slices/authSlice";
import { useUploadImageMutation } from "../slices/uploadApiSlice";
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
} from "../slices/usersApiSlice";
import { getErrorMessage } from "../utils/format";
import {
  validateEmail,
  validateImageFile,
  validatePassword,
} from "../utils/validation";

const DEFAULT_AVATAR = "/images/avatar-default.svg";

const ProfileScreen = () => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const {
    data: profile,
    isLoading,
    error,
    refetch,
  } = useGetProfileQuery();
  const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation();
  const [uploadImage, { isLoading: isUploading }] = useUploadImageMutation();
  const fileInputRef = useRef(null);

  const [name, setName] = useState(userInfo?.name || "");
  const [email, setEmail] = useState(userInfo?.email || "");
  const [bio, setBio] = useState(userInfo?.bio || "");
  const [avatar, setAvatar] = useState(userInfo?.avatar || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  useDocumentTitle("Profile settings");

  useEffect(() => {
    if (!profile) return;
    setName(profile.name || "");
    setEmail(profile.email || "");
    setBio(profile.bio || "");
    setAvatar(profile.avatar || "");
  }, [profile]);

  if (isLoading) return <PageLoader label="Loading profile settings" />;

  if (error || !profile) {
    return (
      <ErrorState
        title="We couldn't load your profile"
        message={getErrorMessage(error, "Please try again in a moment.")}
        onRetry={refetch}
      />
    );
  }

  const clearError = (field) => {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: "" }));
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
      setAvatar(response.image);
      toast.success("Photo uploaded. Save changes to keep it.");
    } catch (uploadError) {
      toast.error(getErrorMessage(uploadError, "Photo upload failed"));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const nextErrors = {};
    if (name.trim().length < 2) nextErrors.name = "Name must be at least 2 characters";
    if (!validateEmail(email)) nextErrors.email = "Enter a valid email address";
    if (bio.length > 300) nextErrors.bio = "Bio must be 300 characters or fewer";

    if (password) {
      const passwordError = validatePassword(password);
      if (passwordError) nextErrors.password = passwordError;
      if (password !== confirmPassword) {
        nextErrors.confirmPassword = "Passwords do not match";
      }
    }

    setErrors(nextErrors);
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      document.getElementById(`profile-${firstError}`)?.focus();
      return;
    }

    const payload = {
      name: name.trim(),
      email: email.trim(),
      bio: bio.trim(),
      avatar,
    };
    if (password) payload.password = password;

    try {
      const updated = await updateProfile(payload).unwrap();
      dispatch(setCredentials(updated));
      setPassword("");
      setConfirmPassword("");
      setErrors({});
      toast.success("Profile updated");
    } catch (saveError) {
      const message = getErrorMessage(saveError, "Unable to save your profile");
      setFormError(message);
      toast.error(message);
    }
  };

  const isBusy = isSaving || isUploading;
  const displayName = name.trim() || "Your name";
  const displayBio = bio.trim() || "Add a short bio so readers know a little about you.";

  return (
    <div>
      <header>
        <p className="eyebrow">Account</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-5xl">
          Profile settings
        </h1>
        <p className="mt-2 max-w-2xl text-ink-500">
          Shape how you appear to readers and keep your sign-in details up to date.
        </p>
      </header>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <form onSubmit={handleSubmit} noValidate className="surface-card p-5 sm:p-8">
          {formError && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-clay-500/25 bg-clay-50 px-4 py-3 text-sm font-medium text-clay-700"
            >
              {formError}
            </div>
          )}

          <section>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Public profile
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-500">
              Your name, photo, and bio appear on your author page and beside
              your stories. Your email stays private.
            </p>
          </section>

          <div className="mt-6 flex flex-col gap-5 border-b border-ink/10 pb-7 sm:flex-row sm:items-center">
            <SafeImage
              src={avatar}
              fallback={DEFAULT_AVATAR}
              alt="Profile photo preview"
              loading="eager"
              className="h-24 w-24 shrink-0 rounded-2xl object-cover shadow-paper ring-1 ring-ink/10"
            />
            <div>
              <p className="text-sm font-semibold text-ink">Profile photo</p>
              <p className="field-hint mt-1">
                JPG, PNG, or WebP, up to 5 MB. Square images work best.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`btn-secondary btn-sm cursor-pointer ${
                    isUploading ? "pointer-events-none opacity-60" : ""
                  }`}
                  disabled={isUploading}
                >
                  <UploadIcon className="h-4 w-4" />
                  {isUploading ? "Uploading…" : "Upload photo"}
                </button>
                <input
                  ref={fileInputRef}
                  id="profile-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  aria-label="Upload profile photo"
                  onChange={handleUpload}
                  disabled={isUploading}
                  tabIndex={-1}
                />
                {avatar && avatar !== DEFAULT_AVATAR && (
                  <button
                    type="button"
                    className="btn-ghost btn-sm"
                    onClick={() => setAvatar("")}
                    disabled={isUploading}
                  >
                    Use default
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-name" className="field-label">
                Display name
              </label>
              <input
                id="profile-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  clearError("name");
                }}
                maxLength={60}
                required
                aria-invalid={errors.name ? "true" : undefined}
                aria-describedby={errors.name ? "profile-name-error" : undefined}
                className={`input ${errors.name ? "input-error" : ""}`}
              />
              {errors.name && (
                <p id="profile-name-error" className="field-error" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="profile-email" className="field-label">
                Email address
              </label>
              <input
                id="profile-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  clearError("email");
                }}
                required
                aria-invalid={errors.email ? "true" : undefined}
                aria-describedby={errors.email ? "profile-email-error" : undefined}
                className={`input ${errors.email ? "input-error" : ""}`}
              />
              {errors.email && (
                <p id="profile-email-error" className="field-error" role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-baseline justify-between gap-4">
                <label htmlFor="profile-bio" className="field-label">
                  Bio
                </label>
                <span className="text-xs text-ink-400" aria-hidden="true">
                  {bio.length}/300
                </span>
              </div>
              <textarea
                id="profile-bio"
                name="bio"
                rows={4}
                value={bio}
                onChange={(event) => {
                  setBio(event.target.value);
                  clearError("bio");
                }}
                maxLength={300}
                placeholder="What do you write about? What should readers know?"
                aria-invalid={errors.bio ? "true" : undefined}
                aria-describedby={errors.bio ? "profile-bio-error" : "profile-bio-hint"}
                className={`input resize-y leading-relaxed ${errors.bio ? "input-error" : ""}`}
              />
              {errors.bio ? (
                <p id="profile-bio-error" className="field-error" role="alert">
                  {errors.bio}
                </p>
              ) : (
                <p id="profile-bio-hint" className="field-hint">
                  A sentence or two is plenty.
                </p>
              )}
            </div>
          </div>

          <section className="mt-8 border-t border-ink/10 pt-7">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Change password
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-500">
              Leave both fields blank to keep your current password.
            </p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <PasswordInput
                id="profile-password"
                name="new-password"
                label="New password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearError("password");
                }}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                hint="Include a letter and a number."
                error={errors.password}
                required={false}
              />
              <PasswordInput
                id="profile-confirmPassword"
                name="confirm-password"
                label="Confirm new password"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  clearError("confirmPassword");
                }}
                autoComplete="new-password"
                placeholder="Type it again"
                error={errors.confirmPassword}
                required={false}
              />
            </div>
          </section>

          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-end">
            <Link to="/dashboard" className="btn-ghost justify-center">
              Cancel
            </Link>
            <button
              type="submit"
              className="btn-primary min-w-36"
              disabled={isBusy}
              aria-busy={isBusy}
            >
              {isBusy ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>

        <aside className="surface-card h-fit p-6 xl:sticky xl:top-24">
          <p className="eyebrow">Reader preview</p>
          <SafeImage
            src={avatar}
            fallback={DEFAULT_AVATAR}
            alt=""
            className="mt-5 h-20 w-20 rounded-2xl object-cover shadow-paper ring-1 ring-ink/10"
          />
          <h2 className="mt-4 break-words font-display text-2xl font-semibold text-ink">
            {displayName}
          </h2>
          <p className="mt-2 break-words text-sm leading-relaxed text-ink-500">
            {displayBio}
          </p>
          <Link
            to={`/authors/${userInfo._id}`}
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-clay-700 transition hover:text-clay-600"
          >
            View public profile
            <ArrowUpRightIcon className="h-4 w-4" />
          </Link>
          <div className="mt-5 border-t border-ink/10 pt-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">
              Private sign-in
            </p>
            <p className="mt-1.5 break-words text-xs text-ink-600">{email}</p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ProfileScreen;
