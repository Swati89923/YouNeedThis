import { useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ApiError, errorMessage } from "../api/client";
import type { Role } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import AuthShell from "../components/site/AuthShell";
import RolePick from "../components/site/RolePick";
import { Spinner } from "../components/ui";
import { PENDING_ROLE, supabase } from "../lib/supabase";

/** Google sign-in and email confirmation links land here. */
export default function AuthCallbackPage() {
  const { session, supabaseLogin } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [needsRole, setNeedsRole] = useState<string | null>(null);
  const [role, setRole] = useState<Role>("DEVELOPER");
  const started = useRef(false);

  async function exchange(token: string, chosen?: Role) {
    try {
      await supabaseLogin(token, chosen);
      localStorage.removeItem(PENDING_ROLE);
    } catch (e) {
      if (e instanceof ApiError && e.message === "ROLE_REQUIRED") setNeedsRole(token);
      else setError(errorMessage(e));
    }
  }

  useEffect(() => {
    // the one-time code may be used only once, so guard against double effects
    if (started.current) return;
    started.current = true;
    if (!supabase) return setError("Google sign-in is not set up.");
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) return setError("That sign-in link is invalid or has expired.");
      const chosen = (localStorage.getItem(PENDING_ROLE) ?? data.session.user.user_metadata.role) as Role | null;
      void exchange(data.session.access_token, chosen ?? undefined);
    });
  }, []);

  if (session) return <Navigate to="/dashboard" replace />;

  return (
    <AuthShell>
      {error ? (
        <>
          <p className="field-error" role="alert">
            {error}
          </p>
          <Link to="/login">Back to log in</Link>
        </>
      ) : needsRole ? (
        <>
          <h1>One last step</h1>
          <RolePick role={role} onChange={setRole} />
          <button className="btn btn-primary btn-block" onClick={() => void exchange(needsRole, role)}>
            Continue
          </button>
        </>
      ) : (
        <Spinner label="Signing you in" />
      )}
    </AuthShell>
  );
}
