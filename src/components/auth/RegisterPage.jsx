import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Mail, Phone, UserRoundPlus } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveLocalProfile } from "@/lib/local-profile";
import { safeReturnTo } from "@/lib/authReturnTo";

export function RegisterPage() {
  const returnTo = safeReturnTo();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      saveLocalProfile({ full_name: fullName, email, phone });
      setSaved(true);
    } catch {
      setError("This browser could not save your profile. Check its storage settings and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (saved) {
    return (
      <AuthLayout icon={CheckCircle2} title="Profile saved" subtitle="Your contact details are stored in this browser on this device.">
        <div className="rounded-2xl bg-sand p-4">
          <p className="text-sm font-semibold text-navy">{fullName}</p>
          <p className="mt-1 text-sm text-ink/55">{email}</p>
          <p className="mt-1 text-sm text-ink/55">{phone}</p>
        </div>
        <Link to="/machinery" className="mt-5 flex h-12 items-center justify-center rounded-full bg-navy text-sm font-semibold text-white hover:bg-navy/90">
          Browse machinery
        </Link>
        <p className="mt-4 text-center text-[11px] leading-relaxed text-ink/40">
          Book as a guest whenever you like. Local profiles are not password-protected and do not sync to other devices.
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={UserRoundPlus} title="Save your details" subtitle="Create a local profile for quicker booking forms">
      <form onSubmit={submit} className="space-y-4">
        <AuthError>{error}</AuthError>
        <div className="space-y-2">
          <Label htmlFor="register-name">Full name</Label>
          <Input id="register-name" autoComplete="name" autoFocus placeholder="Your name" value={fullName} onChange={(event) => setFullName(event.target.value)} className="h-12" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" aria-hidden="true" />
            <Input id="register-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} className="h-12 pl-10" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-phone">Phone</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" aria-hidden="true" />
            <Input id="register-phone" type="tel" autoComplete="tel" placeholder="+27 ..." value={phone} onChange={(event) => setPhone(event.target.value)} className="h-12 pl-10" required />
          </div>
        </div>
        <SubmitButton busy={busy} busyLabel="Saving on this device...">Save local profile</SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-ink/55">
        Already saved here?{" "}
        <AuthLink to="/login" returnTo={returnTo}>Continue</AuthLink>
      </p>
      <p className="mt-4 text-center text-[11px] leading-relaxed text-ink/40">
        No password is collected or stored. This profile is a convenience on this device, not secure authentication.
      </p>
    </AuthLayout>
  );
}
