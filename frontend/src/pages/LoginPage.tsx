import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useLocation, useSearchParams } from "react-router-dom";
import { ApiError, errorMessage } from "../api/client";
import type { Role } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import AuthShell from "../components/site/AuthShell";
import RolePick from "../components/site/RolePick";
import { PENDING_ROLE, supabase } from "../lib/supabase";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export default function LoginPage({ mode = "login" }: { mode?: "login" | "signup" }) {
  const { session, expired, login, register, supabaseLogin } = useAuth();
  const location = useLocation();
  const [params] = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<Role>(params.get("role") === "REVIEWER" ? "REVIEWER" : "DEVELOPER");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (session) {
    const from = (location.state as { from?: string } | null)?.from ?? "/dashboard";
    return <Navigate to={from} replace />;
  }

  const callbackUrl = `${window.location.origin}/auth/callback`;

  async function google() {
    if (!supabase) return;
    setBusy(true);
    if (mode === "signup") localStorage.setItem(PENDING_ROLE, role);
    else localStorage.removeItem(PENDING_ROLE);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl },
    });
    if (error) {
      setError(error.message);
      setBusy(false);
    }
  }

  async function signIn() {
    if (!supabase) return login(email, password);
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (!error) return supabaseLogin(data.session.access_token, data.user.user_metadata.role);
    // accounts made before Supabase (and the super admin) still live on our server
    try {
      await login(email, password);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) throw new Error(error.message);
      throw e;
    }
  }

  async function signUp() {
    if (!supabase) return register(name, email, password, role);
    localStorage.setItem(PENDING_ROLE, role);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: callbackUrl, data: { full_name: name.trim(), role } },
    });
    if (error) throw new Error(error.message);
    if (data.session) return supabaseLogin(data.session.access_token, role);
    setMessage("Check your email and open the link to confirm your account.");
    setBusy(false);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (mode === "signup") {
      if (name.trim().length < 2) return setError("Enter your full name.");
      if (password.length < 8) return setError("Use a password with at least 8 characters.");
    }
    if (!email.trim() || !password) return setError("Enter your email and password.");

    setBusy(true);
    try {
      await (mode === "login" ? signIn() : signUp());
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <h1 className="text-3xl!">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      <p className="muted">
        {mode === "login" ? "Log in to continue." : "It takes less than a minute."}
      </p>

      {expired && mode === "login" && (
        <p className="notice" role="status">
          Your session expired. Please sign in again.
        </p>
      )}

      {supabase && (
        <>
          <button type="button" className="btn btn-secondary btn-block mt-6 min-h-12!" onClick={google} disabled={busy}>
            <GoogleIcon /> Continue with Google
          </button>
          <div className="my-5 flex items-center gap-3 text-xs text-dim">
            <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
          </div>
        </>
      )}

      <form onSubmit={submit} noValidate className="mt-5">
        {mode === "signup" && (
          <>
            <RolePick role={role} onChange={setRole} />
            <div className="field">
              <label htmlFor="name">Full name</label>
              <input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
          </>
        )}

        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <div className="relative">
            <input
              id="password"
              className="pr-11!"
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide what you typed" : "Show what you typed"}
              aria-pressed={showPassword}
              className="absolute top-1 right-1 grid h-8 w-8 cursor-pointer place-items-center rounded-full text-dim hover:bg-soft"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {mode === "signup" && <small className="muted">At least 8 characters.</small>}
        </div>

        {mode === "login" && supabase && (
          <p className="-mt-2 text-right text-sm">
            <Link to="/forgot-password">Forgot password?</Link>
          </p>
        )}
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="notice" role="status">
            {message}
          </p>
        )}

        <button className="btn btn-primary btn-block min-h-12!" disabled={busy}>
          {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
        </button>
      </form>

      {mode === "signup" && (
        <p className="muted mt-4 text-center text-xs">
          By continuing you agree to the <Link to="/legal/terms">Terms</Link> &amp;{" "}
          <Link to="/legal/privacy">Privacy</Link>.
        </p>
      )}

      <p className="switch">
        {mode === "login" ? "New here? " : "Already have an account? "}
        <Link to={mode === "login" ? "/signup" : "/login"} state={location.state}>
          {mode === "login" ? "Create an account" : "Log in"}
        </Link>
      </p>
    </AuthShell>
  );
}
