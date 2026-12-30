import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import AuthShell from "../components/site/AuthShell";
import { useToast } from "../components/Toast";
import { supabase } from "../lib/supabase";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const toast = useToast();
  const { logout } = useAuth();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setError("Use a password with at least 8 characters.");
    if (!supabase) return setError("Password reset is not set up yet.");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return setError(error.message);
    await supabase.auth.signOut();
    logout();
    toast.success("Password changed. Log in with the new one.");
    navigate("/login", { replace: true });
  }

  return (
    <AuthShell>
      <h1 className="text-3xl!">Set a new password</h1>
      <form onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="password">New password</label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary btn-block">Save password</button>
      </form>
    </AuthShell>
  );
}
