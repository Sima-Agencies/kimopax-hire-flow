import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";

const LOGO = "https://media.base44.com/images/public/6b110d008c30eec8d7e3bf06/410f361940c3c568d99a13b4f8df1a7c_kimopax_logo.png";

export function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="min-h-screen bg-sand text-navy lg:grid lg:grid-cols-2">
      <aside className="hidden min-h-screen flex-col justify-between bg-navy p-10 text-white lg:flex xl:p-14">
        <Link to="/" aria-label="Kimopax home">
          <Image src={LOGO} alt="Kimopax" fittingType="fit" className="h-12 w-40" />
        </Link>
        <div className="max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-brand">Machinery hire · Engineering · Water</p>
          <h2 className="mt-5 text-4xl font-semibold leading-tight xl:text-5xl">A smoother start to every site job.</h2>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/65">Save your contact details on this device and make future machinery requests faster. Booking remains available without a profile.</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {["South Africa wide", "Clear hire estimates", "Supplier confirmation"].map((item) => (
              <span key={item} className="rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs text-white/75">{item}</span>
            ))}
          </div>
        </div>
        <p className="text-xs text-white/40">Your saved profile stays in this browser on this device.</p>
      </aside>

      <main className="flex min-h-screen items-center justify-center px-5 py-8 sm:px-8 lg:px-12">
        <div className="w-full max-w-[480px]">
          <Link to="/" aria-label="Kimopax home" className="mb-8 inline-flex lg:hidden">
            <Image src={LOGO} alt="Kimopax" fittingType="fit" className="h-10 w-32" />
          </Link>
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand text-white">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-navy">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-ink/55">{subtitle}</p>}
            </div>
          </div>
          <section className="rounded-[26px] border border-black/5 bg-white p-6 shadow-card sm:p-8">{children}</section>
          {footer && <p className="mt-5 text-center text-xs text-ink/45">{footer}</p>}
        </div>
      </main>
    </div>
  );
}
