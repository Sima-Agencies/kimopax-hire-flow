import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Mail, UserRound } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { readLocalProfile } from "@/lib/local-profile";
import { safeReturnTo } from "@/lib/authReturnTo";

export function LoginPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const profile = readLocalProfile();
    if (!profile || profile.email !== email.trim().toLowerCase()) {
      setError("No saved profile matches that email on this device. Create a local profile to continue.");
      setBusy(false);
      return;
    }
    window.location.href = returnTo;
  }

  return (
    <AuthLayout icon={UserRound} title="Welcome back" subtitle="Open the profile saved on this device">
      <form onSubmit={submit} className="space-y-4">
        <AuthError>{error}</AuthError>
        <div className="space-y-2">
          <Label htmlFor="login-email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" aria-hidden="true" />
            <Input id="login-email" type="email" autoComplete="email" autoFocus placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} className="h-12 pl-10" required />
          </div>
        </div>
        <SubmitButton busy={busy} busyLabel="Opening profile...">Continue</SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-ink/55">
        New to Kimopax?{" "}
        <AuthLink to="/register" returnTo={returnTo}>Save a profile</AuthLink>
      </p>
      <Link to="/machinery" className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-brand hover:underline">
        Continue as guest <ArrowRight className="h-4 w-4" />
      </Link>
      <p className="mt-5 text-center text-[11px] leading-relaxed text-ink/40">
        Local profile only. It is not a secure password-protected account and is available only in this browser.
      </p>
    </AuthLayout>
  );
}
