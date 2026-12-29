import { useState } from "react";
import { Link } from "react-router-dom";
import AuthShell from "../components/site/AuthShell";
import { supabase } from "../lib/supabase";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return setStatus({ ok: false, text: "Password reset is not set up yet." });
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    setStatus(
      error
        ? { ok: false, text: error.message }
        : { ok: true, text: "If that email has an account, a reset link is on its way." },
    );
  }

  return (
    <AuthShell>
      <h1 className="text-3xl!">Forgot password</h1>
      <p className="muted">We will email you a link to set a new one.</p>
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {status && (
          <p className={status.ok ? "notice" : "field-error"} role="status">
            {status.text}
          </p>
        )}
        <button className="btn btn-primary btn-block" disabled={busy}>
          Send reset link
        </button>
      </form>
      <p className="switch">
        <Link to="/login">Back to log in</Link>
      </p>
    </AuthShell>
  );
}
