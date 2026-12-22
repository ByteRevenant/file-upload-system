import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CircleCheck, CircleX, Loader2, MailWarning } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { StatusCard } from "@/components/auth/StatusCard";
import { Button } from "@/components/ui/button";
import { authService } from "@/services/authService";
import { parseApiError } from "@/utils/errors";

type State = { kind: "loading" } | { kind: "success"; message: string } | { kind: "error"; message: string } | { kind: "missing" };

/**
 * Module-level cache keyed by token. The backend clears the token on first use, so a second call
 * (React StrictMode double-effects, or a re-render) would wrongly report failure.
 */
const verificationRequests = new Map<string, Promise<string>>();

function verifyOnce(token: string) {
  let request = verificationRequests.get(token);
  if (!request) {
    request = authService.verifyEmail(token).then((r) => r.message);
    verificationRequests.set(token, request);
  }
  return request;
}

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get("token")?.trim() ?? "";
  const [state, setState] = useState<State>(token ? { kind: "loading" } : { kind: "missing" });
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    if (!token) return;
    verifyOnce(token)
      .then((message) => mounted.current && setState({ kind: "success", message }))
      .catch((error) => {
        if (!mounted.current) return;
        const parsed = parseApiError(error);
        setState({
          kind: "error",
          message:
            parsed.status === 400
              ? "This verification link is invalid or has already been used. If you've already verified, just sign in."
              : parsed.message,
        });
      });
    return () => {
      mounted.current = false;
    };
  }, [token]);

  const loginButton = (
    <Button asChild className="h-10">
      <Link to="/login">Go to sign in</Link>
    </Button>
  );

  return (
    <AuthLayout title="Email verification">
      {state.kind === "loading" && (
        <StatusCard icon={Loader2} spin tone="info" title="Verifying your email…">
          This only takes a moment.
        </StatusCard>
      )}
      {state.kind === "success" && (
        <StatusCard icon={CircleCheck} tone="success" title="Email verified" actions={loginButton}>
          Your account is active. You can now sign in to FileFlow.
        </StatusCard>
      )}
      {state.kind === "error" && (
        <StatusCard
          icon={CircleX}
          tone="error"
          title="Verification failed"
          actions={
            <>
              {loginButton}
              <Button asChild variant="outline" className="h-10">
                <Link to="/signup">Create a new account</Link>
              </Button>
            </>
          }
        >
          {state.message}
        </StatusCard>
      )}
      {state.kind === "missing" && (
        <StatusCard icon={MailWarning} tone="error" title="Missing verification token" actions={loginButton}>
          Open the link from your verification email. It should look like <code className="rounded bg-muted px-1 py-0.5 text-xs">/verify-email?token=…</code>
        </StatusCard>
      )}
    </AuthLayout>
  );
}
