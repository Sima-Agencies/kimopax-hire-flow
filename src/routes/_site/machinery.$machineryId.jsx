import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Heart,
  Loader2,
  MapPin,
  Share2,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import StatusPill from "@/components/StatusPill";
import { formatZAR } from "@/lib/format";
import { rankOptions, withDistance } from "@/lib/geo";
import { useSiteLocation } from "@/hooks/useSiteLocation";

export const Route = createFileRoute("/_site/machinery/$machineryId")({
  head: () => ({ meta: [{ title: "Machinery details | Kimopax" }] }),
  component: MachineryDetail,
});

const FAVOURITES_KEY = "kimopax:favourites";

function MachineryDetail() {
  const { machineryId } = Route.useParams();
  const navigate = useNavigate();
  const { location } = useSiteLocation();
  const [machine, setMachine] = useState(null);
  const [siblings, setSiblings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [specsOpen, setSpecsOpen] = useState(false);
  const [favourite, setFavourite] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const record = await base44.entities.Machinery.get(machineryId);
        if (!active) return;
        setMachine(record);
        const sameType = await base44.entities.Machinery.filter({ name: record.name });
        if (active) setSiblings(sameType || []);
      } catch {
        if (active) setMachine(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [machineryId]);

  useEffect(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(FAVOURITES_KEY) || "[]");
      setFavourite(Array.isArray(stored) && stored.includes(machineryId));
    } catch {
      setFavourite(false);
    }
  }, [machineryId]);

  const toggleFavourite = () => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(FAVOURITES_KEY) || "[]");
      const next = Array.isArray(stored) ? stored : [];
      const updated = next.includes(machineryId)
        ? next.filter((id) => id !== machineryId)
        : [...next, machineryId];
      window.localStorage.setItem(FAVOURITES_KEY, JSON.stringify(updated));
      setFavourite(updated.includes(machineryId));
    } catch {
      setFavourite((value) => !value);
    }
  };

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: machine?.name, url });
        return;
      } catch {
        // fall back to clipboard below
      }
    }
    await navigator.clipboard?.writeText(url);
    toast("Link copied");
  };

  const options = useMemo(() => {
    if (!siblings.length) return [];
    return rankOptions(siblings.map((item) => withDistance(item, location)), 8);
  }, [siblings, location]);

  const current = useMemo(() => {
    if (!machine) return null;
    return withDistance(machine, location);
  }, [machine, location]);

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center text-ink/40">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (!machine) {
    return (
      <div className="px-5 pt-20 text-center">
        <p className="text-[14px] font-semibold text-navy">This machine is no longer listed</p>
        <Link to="/machinery" className="mt-3 inline-block rounded-full bg-navy px-4 py-2 text-[11px] text-white">
          Back to marketplace
        </Link>
      </div>
    );
  }

  const features = [
    machine.operator_available && { icon: CheckCircle2, label: "Operator available" },
    machine.inspected && { icon: ShieldCheck, label: "Inspected equipment" },
    machine.gps_tracking && { icon: MapPin, label: "GPS delivery tracking" },
    { icon: Clock, label: "Flexible rental" },
  ].filter(Boolean);

  return (
    <div className="pb-4 md:grid md:grid-cols-2 md:items-start md:gap-8 md:px-8 md:pt-8">
      <div className="relative md:sticky md:top-28 md:overflow-hidden md:rounded-[26px]">
        <Image src={machine.image_url} alt={machine.name} className="h-[290px] w-full md:h-[420px] lg:h-[500px]" fittingType="fill" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <button
            type="button"
            onClick={() => navigate({ to: "/machinery" })}
            aria-label="Back"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-navy shadow-soft"
          >
            <ArrowRight className="h-4 w-4 rotate-180" strokeWidth={2.2} />
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={share}
              aria-label="Share"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-navy shadow-soft"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleFavourite}
              aria-label="Save machine"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-soft"
            >
              <Heart
                className={`h-4 w-4 ${favourite ? "fill-brick text-brick" : "text-navy"}`}
                strokeWidth={2}
              />
            </button>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />
      </div>

      <div className="relative -mt-5 rounded-t-[28px] bg-white px-5 pb-36 pt-5 md:mt-0 md:min-w-0 md:px-0 md:pb-24 md:pt-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-[19px] font-semibold text-navy md:whitespace-normal">{machine.name}</h1>
              <StatusPill status={machine.status} />
            </div>
            <p className="mt-0.5 text-[11px] text-ink/50">
              {machine.model} · {machine.manufacturer}
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="flex items-center gap-1 text-[10.5px] font-medium text-navy">
                <Star className="h-3 w-3 fill-sun text-sun" /> {machine.rating || "New"}
              </span>
              <span className="text-[10px] text-ink/40">({machine.reviews_count || 0} reviews)</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[16px] font-semibold text-brand">{formatZAR(machine.hourly_rate)}</p>
            <p className="text-[9.5px] text-ink/40">per hour</p>
            <p className="mt-1 text-[9.5px] text-ink/40">
              {formatZAR(machine.daily_rate)} / day
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-1.5">
          {features.map(({ icon: Icon, label }) => (
            <div key={label} className="rounded-2xl bg-sand px-1.5 py-2.5 text-center">
              <Icon className="mx-auto h-4 w-4 text-brand" strokeWidth={1.9} />
              <p className="mt-1 text-[8.5px] font-medium leading-tight text-ink/60">{label}</p>
            </div>
          ))}
        </div>

        <div className="mt-5">
          <p className="text-[13px] font-semibold text-navy">Overview</p>
          <p className="mt-1.5 text-[11.5px] font-light leading-relaxed text-ink/60">{machine.description}</p>
        </div>

        <button
          type="button"
          onClick={() => setSpecsOpen((value) => !value)}
          className="mt-4 flex w-full items-center justify-between rounded-2xl bg-sand px-4 py-3"
        >
          <span className="text-[12px] font-semibold text-navy">Specifications</span>
          <ChevronDown className={`h-4 w-4 text-ink/40 transition-transform ${specsOpen ? "rotate-180" : ""}`} />
        </button>
        {specsOpen && (
          <div className="mt-2 space-y-1.5 rounded-2xl border border-black/5 px-4 py-3">
            {(machine.specs || []).map((spec) => {
              const [label, ...rest] = String(spec).split(":");
              return (
                <div key={spec} className="flex items-start justify-between gap-4">
                  <p className="text-[10.5px] text-ink/45">{label}</p>
                  <p className="text-right text-[10.5px] font-medium text-navy">{rest.join(":").trim()}</p>
                </div>
              );
            })}
            <div className="flex items-center justify-between gap-4 border-t border-black/5 pt-1.5">
              <p className="text-[10.5px] text-ink/45">Fuel</p>
              <p className="text-[10.5px] font-medium text-navy">
                {machine.fuel_included ? "Included in rate" : "Customer supplied"}
              </p>
            </div>
            <div className="flex items-center justify-between gap-4">
              <p className="text-[10.5px] text-ink/45">Insurance</p>
              <p className="text-[10.5px] font-medium text-navy">
                {machine.insurance_included ? "Covered by supplier" : "Confirm with supplier"}
              </p>
            </div>
            <div className="flex items-center justify-between gap-4">
              <p className="text-[10.5px] text-ink/45">Minimum hire</p>
              <p className="text-[10.5px] font-medium text-navy">{machine.min_hours} hours</p>
            </div>
          </div>
        )}

        <div className="mt-5 rounded-[22px] border border-black/5 bg-white px-4 py-4 shadow-soft">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-semibold text-navy">Nearest supplier</p>
            <span className="rounded-full bg-grass/10 px-2 py-0.5 text-[8.5px] font-semibold uppercase tracking-wide text-grass">
              Available
            </span>
          </div>
          <div className="mt-2.5 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mist text-navy">
              <Truck className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-medium text-navy">{machine.supplier_name}</p>
              <p className="truncate text-[10px] text-ink/45">
                {machine.depot_label}, {machine.province}
              </p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-black/5 pt-3">
            <div>
              <p className="text-[9px] text-ink/40">Distance</p>
              <p className="text-[11.5px] font-semibold text-navy">{current?.distance_km} km</p>
            </div>
            <div>
              <p className="text-[9px] text-ink/40">Travel time</p>
              <p className="text-[11.5px] font-semibold text-navy">{current?.eta_minutes} min</p>
            </div>
            <div>
              <p className="text-[9px] text-ink/40">Delivery</p>
              <p className="text-[11.5px] font-semibold text-navy">{formatZAR(current?.delivery_fee)}</p>
            </div>
          </div>
          <p className="mt-2 text-[9px] leading-relaxed text-ink/40">
            Distance and delivery are provisional estimates from your selected site. The supplier confirms final routing.
          </p>
        </div>

        {options.length > 1 && (
          <div className="mt-5">
            <p className="text-[13px] font-semibold text-navy">Compare suppliers</p>
            <p className="text-[10px] text-ink/40">Ranked by estimated rental plus delivery for an 8 hour hire.</p>
            <div className="mt-2.5 space-y-2">
              {options.slice(0, 3).map((option) => (
                <Link
                  key={option.id}
                  to="/machinery/$machineryId"
                  params={{ machineryId: option.id }}
                  className="block rounded-[18px] border border-black/5 px-3.5 py-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[11.5px] font-semibold text-navy">{option.supplier_name}</p>
                    <p className="text-[11.5px] font-semibold text-brand">{formatZAR(option.hourly_rate)}/hr</p>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1">
                    {option.badges.map((badge) => (
                      <span
                        key={badge}
                        className="rounded-full bg-mist px-2 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-navy"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1.5 text-[10px] text-ink/45">
                    {option.distance_km} km · {option.eta_minutes} min · delivery {formatZAR(option.delivery_fee)} ·
                    est. {formatZAR(option.estimated_total)}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-[84px] z-30 mx-auto w-full max-w-[480px] px-4 md:bottom-4 md:max-w-3xl md:px-5">
        <div className="flex items-center gap-1.5 rounded-[22px] bg-navy px-3 py-2.5 shadow-float">
          <div className="min-w-0 flex-1">
            <p className="text-[8px] uppercase tracking-wider text-white/45">From</p>
            <p className="whitespace-nowrap text-[12.5px] font-semibold text-white">
              {formatZAR(machine.hourly_rate)}
              <span className="text-[8.5px] font-normal text-white/50">/hr</span>
            </p>
          </div>
          <Link
            to="/book/$machineryId"
            params={{ machineryId: machine.id }}
            search={{ mode: "book" }}
            className="shrink-0 whitespace-nowrap rounded-full bg-white px-3 py-2.5 text-[10.5px] font-semibold text-navy"
          >
            Book machinery
          </Link>
          <Link
            to="/book/$machineryId"
            params={{ machineryId: machine.id }}
            search={{ mode: "quote" }}
            className="shrink-0 whitespace-nowrap rounded-full border border-white/20 px-2.5 py-2.5 text-[10px] font-medium text-white/85"
          >
            Quote
          </Link>
        </div>
      </div>
    </div>
  );
}