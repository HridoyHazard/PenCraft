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
import { useLoginMutation } from "../slices/usersApiSlice";
import { getErrorMessage } from "../utils/format";
import { validateEmail } from "../utils/validation";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { userInfo } = useSelector((state) => state.auth);
  const [login, { isLoading }] = useLoginMutation();

  useDocumentTitle("Log in");

  const from = location.state?.from;
  const redirectTo = from ? `${from.pathname}${from.search || ""}` : "/";

  if (userInfo) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const nextErrors = {};
    if (!validateEmail(email)) nextErrors.email = "Enter a valid email address";
    if (!password) nextErrors.password = "Enter your password";
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) return;

    try {
      const response = await login({ email: email.trim(), password }).unwrap();
      dispatch(setCredentials(response));
      toast.success(`Welcome back, ${response.name.split(" ")[0]}`);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error, "Invalid email or password"));
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Return to your desk."
      intro="Sign in to continue reading, writing, and tending your stories."
      footer={
        <p>
          New to PenCraft?{" "}
          <Link
            to="/signup"
            state={location.state}
            className="font-semibold text-clay-700 underline decoration-clay-500/40 underline-offset-4 transition hover:decoration-clay-500"
          >
            Create an account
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
          <label htmlFor="login-email" className="field-label">
            Email address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (errors.email) setErrors((current) => ({ ...current, email: "" }));
            }}
            placeholder="you@example.com"
            required
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            className={`input ${errors.email ? "input-error" : ""}`}
          />
          {errors.email && (
            <p id="login-email-error" className="field-error" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <PasswordInput
          id="login-password"
          name="password"
          label="Password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (errors.password) setErrors((current) => ({ ...current, password: "" }));
          }}
          autoComplete="current-password"
          placeholder="Enter your password"
          error={errors.password}
        />

        <button
          type="submit"
          className="btn-primary w-full"
          disabled={isLoading}
          aria-busy={isLoading}
        >
          {isLoading && <Loader label="Signing in" />}
          {isLoading ? "Signing in…" : "Sign in"}
          {!isLoading && <ArrowRightIcon className="h-4 w-4" />}
        </button>
      </form>
    </AuthShell>
  );
};

export default Login;
