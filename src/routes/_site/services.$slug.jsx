import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Paperclip, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import TopBar from "@/components/TopBar";
import { useAuth } from "@/lib/AuthContext";
import { useSiteLocation } from "@/hooks/useSiteLocation";

export const Route = createFileRoute("/_site/services/$slug")({
  head: () => ({ meta: [{ title: "Service enquiry | Kimopax" }] }),
  component: ServiceDetail,
});

function ServiceDetail() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { location } = useSiteLocation();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    site_location: "",
    details: "",
    file_uri: "",
    file_name: "",
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const matches = await base44.entities.ServiceCategory.filter({ slug });
        if (active) setService(matches?.[0] || null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        full_name: prev.full_name || user.full_name || "",
        email: prev.email || user.email || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    setForm((prev) => ({ ...prev, site_location: prev.site_location || location.label }));
  }, [location.label]);

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const uploadFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const result = await base44.integrations.Core.UploadPrivateFile({ file });
      setForm((prev) => ({ ...prev, file_uri: result.file_uri, file_name: file.name }));
    } catch {
      setError("The file could not be uploaded. You can submit without it.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!service) return;
    setSending(true);
    setError("");
    try {
      await base44.entities.ServiceRequest.create({
        service_name: service.name,
        service_slug: service.slug,
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        province: location.province,
        site_location: form.site_location,
        details: form.details,
        file_uri: form.file_uri,
        file_name: form.file_name,
        status: "new",
        is_demo: false,
      });
      setSent(true);
    } catch {
      setError("The enquiry could not be sent. Please check your details and try again.");
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center text-ink/40">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="px-5 pt-20 text-center">
        <p className="text-[14px] font-semibold text-navy">That service is not available</p>
        <button
          type="button"
          onClick={() => navigate({ to: "/services" })}
          className="mt-3 rounded-full bg-navy px-4 py-2 text-[11px] text-white"
        >
          All services
        </button>
      </div>
    );
  }

  return (
    <div className="pb-8">
      <div className="relative">
        <Image src={service.image_url} alt={service.name} className="h-[230px] w-full md:h-[340px]" fittingType="fill" />
        <div className="absolute inset-x-0 top-0 p-4">
          <TopBar light title="" onBack={() => navigate({ to: "/services" })} />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white to-transparent" />
      </div>

      <div className="relative -mt-6 rounded-t-[28px] bg-white px-5 pt-5 md:grid md:grid-cols-2 md:items-start md:gap-8 md:px-8 md:pt-8">
        <div>
        <h1 className="text-[19px] font-semibold text-navy">{service.name}</h1>
        <p className="mt-1 text-[11px] font-light leading-relaxed text-ink/55">{service.summary}</p>

        <p className="mt-4 text-[11.5px] font-light leading-relaxed text-ink/65">{service.description}</p>

        {service.highlights?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {service.highlights.map((item) => (
              <span key={item} className="rounded-full bg-mist/70 px-2.5 py-1 text-[9.5px] font-medium text-navy">
                {item}
              </span>
            ))}
          </div>
        )}

        {service.deliverables?.length > 0 && (
          <div className="mt-5 rounded-[22px] border border-black/5 p-4">
            <p className="text-[12px] font-semibold text-navy">What you receive</p>
            <ul className="mt-2 space-y-1.5">
              {service.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[10.5px] text-ink/60">
                  <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-grass" />
                  {item}
                </li>
              ))}
            </ul>
            {service.lead_time && (
              <p className="mt-2.5 text-[9.5px] text-ink/40">Typical response: {service.lead_time}</p>
            )}
          </div>
        )}

        </div>
        {sent ? (
          <div className="mt-6 rounded-[22px] bg-grass/10 px-4 py-6 text-center md:mt-0">
            <ShieldCheck className="mx-auto h-7 w-7 text-grass" />
            <p className="mt-2 text-[13px] font-semibold text-navy">Enquiry received</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-ink/55">
              A Kimopax specialist will review your site details and respond with a scoped quotation.
            </p>
            <button
              type="button"
              onClick={() => navigate({ to: "/services" })}
              className="mt-4 rounded-full bg-navy px-4 py-2 text-[11px] font-medium text-white"
            >
              Back to services
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-2.5 md:mt-0 md:rounded-[22px] md:border md:border-border md:bg-sand/50 md:p-6">
            <p className="text-[13px] font-semibold text-navy">Request a quotation</p>

            <Field label="Full name" value={form.full_name} onChange={update("full_name")} required />
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Email" type="email" value={form.email} onChange={update("email")} required />
              <Field label="Phone" value={form.phone} onChange={update("phone")} />
            </div>
            <Field label="Site location" value={form.site_location} onChange={update("site_location")} />

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Project details</p>
              <textarea
                value={form.details}
                onChange={update("details")}
                rows={3}
                placeholder="What needs to be investigated or installed?"
                className="mt-1.5 w-full rounded-xl border border-black/10 px-3 py-2.5 text-[12px] text-navy outline-none placeholder:text-ink/35"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-black/15 px-3 py-2.5">
              <Paperclip className="h-3.5 w-3.5 text-brand" />
              <span className="text-[10.5px] text-ink/55">
                {uploading
                  ? "Uploading"
                  : form.file_name || "Attach a site plan, photograph or report (stored privately)"}
              </span>
              <input type="file" onChange={uploadFile} className="hidden" accept="image/*,.pdf,.doc,.docx" />
            </label>

            {error && <p className="rounded-xl bg-brick/10 px-3 py-2 text-[10.5px] text-brick">{error}</p>}

            <button
              type="submit"
              disabled={sending}
              className="w-full rounded-full bg-navy py-3 text-[12px] font-semibold text-white disabled:opacity-50"
            >
              {sending ? "Sending enquiry" : "Submit enquiry"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", required }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">{label}</p>
      <input
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        className="mt-1.5 h-11 w-full rounded-xl border border-black/10 px-3 text-[12px] text-navy outline-none"
      />
    </div>
  );
}