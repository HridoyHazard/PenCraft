import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import AuthShell from "../components/AuthShell";
import { ArrowRightIcon } from "../components/Icons";
import Loader from "../components/Loader";
import PasswordInput from "../components/PasswordInput";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { setCredentials } from "../slices/authSlice";
import { useRegisterMutation } from "../slices/usersApiSlice";
import { getErrorMessage } from "../utils/format";
import { validateEmail, validatePassword } from "../utils/validation";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { userInfo } = useSelector((state) => state.auth);
  const [register, { isLoading }] = useRegisterMutation();

  useDocumentTitle("Create an account");

  const from = location.state?.from;
  const redirectTo = from ? `${from.pathname}${from.search || ""}` : "/";

  if (userInfo) {
    return <Navigate to={redirectTo} replace />;
  }

  const clearError = (field) => {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const nextErrors = {};
    if (name.trim().length < 2) nextErrors.name = "Name must be at least 2 characters";
    if (!validateEmail(email)) nextErrors.email = "Enter a valid email address";
    const passwordError = validatePassword(password);
    if (passwordError) nextErrors.password = passwordError;
    if (!confirmPassword) nextErrors.confirmPassword = "Confirm your password";
    else if (password !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(nextErrors);
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      document.getElementById(`register-${firstError}`)?.focus();
      return;
    }

    try {
      const response = await register({
        name: name.trim(),
        email: email.trim(),
        password,
      }).unwrap();
      dispatch(setCredentials(response));
      toast.success("Welcome to PenCraft");
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to create your account"));
    }
  };

  return (
    <AuthShell
      eyebrow="Join the journal"
      title="Make room for your words."
      intro="Create a free account to publish stories and keep them in one calm place."
      footer={
        <p>
          Already have an account?{" "}
          <Link
            to="/login"
            state={location.state}
            className="font-semibold text-clay-700 underline decoration-clay-500/40 underline-offset-4 transition hover:decoration-clay-500"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-clay-500/25 bg-clay-50 px-4 py-3 text-sm font-medium text-clay-700"
          >
            {formError}
          </div>
        )}

        <div>
          <label htmlFor="register-name" className="field-label">
            Your name
          </label>
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              clearError("name");
            }}
            maxLength={60}
            placeholder="How readers will see you"
            required
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby={errors.name ? "register-name-error" : undefined}
            className={`input ${errors.name ? "input-error" : ""}`}
          />
          {errors.name && (
            <p id="register-name-error" className="field-error" role="alert">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="register-email" className="field-label">
            Email address
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearError("email");
            }}
            placeholder="you@example.com"
            required
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={errors.email ? "register-email-error" : undefined}
            className={`input ${errors.email ? "input-error" : ""}`}
          />
          {errors.email && (
            <p id="register-email-error" className="field-error" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <PasswordInput
          id="register-password"
          name="password"
          label="Password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearError("password");
          }}
          autoComplete="new-password"
          placeholder="Create a password"
          hint="At least 8 characters, including a letter and a number."
          error={errors.password}
        />

        <PasswordInput
          id="register-confirmPassword"
          name="confirmPassword"
          label="Confirm password"
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            clearError("confirmPassword");
          }}
          autoComplete="new-password"
          placeholder="Type your password again"
          error={errors.confirmPassword}
        />

        <button
          type="submit"
          className="btn-primary w-full"
          disabled={isLoading}
          aria-busy={isLoading}
        >
          {isLoading && <Loader label="Creating account" />}
          {isLoading ? "Creating account…" : "Create account"}
          {!isLoading && <ArrowRightIcon className="h-4 w-4" />}
        </button>
      </form>
    </AuthShell>
  );
};

export default Register;
