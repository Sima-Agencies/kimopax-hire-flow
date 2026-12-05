import { createFileRoute, useNavigate, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import ActiveBookingCard from "@/components/home/ActiveBookingCard";
import HomeIntro from "@/components/home/HomeIntro";
import HomeHeader from "@/components/home/HomeHeader";
import LocationPicker from "@/components/home/LocationPicker";

import MachineryCard from "@/components/MachineryCard";
import SectionTitle from "@/components/SectionTitle";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useSiteLocation } from "@/hooks/useSiteLocation";
import { withDistance } from "@/lib/geo";

export const Route = createFileRoute("/_site/")({
  component: HomePage,
});

const SupplierMap = lazy(() => import("@/components/home/SupplierMap"));

const ACTIVE_STATUSES = ["pending", "confirmed", "preparing", "dispatched", "en_route", "on_site", "in_progress", "collection"];

function HomePage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoadingAuth } = useAuth();
  const { location, setLocation } = useSiteLocation();
  const [greeting, setGreeting] = useState("Welcome");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [machines, setMachines] = useState([]);
  const [supplierDepots, setSupplierDepots] = useState([]);
  const [activeBooking, setActiveBooking] = useState(null);

  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening");
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const page = await base44.entities.Machinery.list({ sort: "-rating", limit: 40 }).catch(() => ({ items: [] }));
      if (!active) return;
      const nearby = (page?.items || []).map((machine) => withDistance(machine, location));
      setMachines(nearby);
    })();
    return () => {
      active = false;
    };
  }, [location]);

  useEffect(() => {
    let active = true;
    base44.entities.Supplier.list({ limit: 200 }).then((page) => {
      if (active) setSupplierDepots(page?.items || []);
    }).catch(() => {
      if (active) setSupplierDepots([]);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (isLoadingAuth || !isAuthenticated) return;
    let active = true;
    (async () => {
      const page = await base44.entities.Booking.list({ sort: "-created_date", limit: 20 }).catch(() => ({ items: [] }));
      if (!active) return;
      const live = (page?.items || []).find((booking) => ACTIVE_STATUSES.includes(booking.status));
      setActiveBooking(live || null);
    })();
    return () => {
      active = false;
    };
  }, [isAuthenticated, isLoadingAuth]);

  const firstName = (user?.full_name || "").trim().split(" ")[0] || "there";
  const initials =
    (user?.full_name || "Kimopax")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "KX";

  const nearby = machines.filter((machine) => machine.distance_km <= 200);
  const suppliers = new Set(nearby.map((machine) => machine.supplier_id)).size;
  const nearest = nearby.length ? Math.min(...nearby.map((machine) => machine.eta_minutes)) : null;

  const overview = [
    { label: "Machines nearby", value: String(nearby.length), icon: "truck" },
    { label: "Available suppliers", value: String(suppliers), icon: "suppliers" },
    { label: "Nearest arrival", value: nearest ? `${nearest} min` : "—", icon: "clock" },
  ];

  const recommended = [...nearby].sort((a, b) => a.distance_km - b.distance_km).slice(0, 8);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 pb-4 pt-6 md:px-10 md:pt-8 xl:px-14">
      <HomeHeader
        greeting={greeting}
        name={firstName}
        initials={initials}
        location={location}
        onOpenLocation={() => setPickerOpen(true)}
        onOpenNotifications={() => toast("No new notifications")}
      />

      <HomeIntro onOpen={() => navigate({ to: "/machinery" })} overview={overview} />
      <ClientOnly fallback={<div className="mt-4 h-[240px] rounded-[24px] bg-sand" />}>
        <Suspense fallback={<div className="mt-4 h-[240px] rounded-[24px] bg-sand" />}>
          <SupplierMap location={location} suppliers={supplierDepots} machinery={machines} />
        </Suspense>
      </ClientOnly>

      {activeBooking && <ActiveBookingCard booking={activeBooking} />}

      <SectionTitle
        title="Recommended near you"
        subtitle={`Available close to ${location.label.split(",")[0]}`}
        to="/machinery"
      />
      <div className="-mx-5 mt-3 flex gap-3 overflow-x-auto px-5 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 lg:grid-cols-4">
        {recommended.map((machine) => (
          <MachineryCard key={machine.id} machine={machine} />
        ))}
        {recommended.length === 0 && (
          <p className="py-6 text-[11px] text-ink/40">Machinery listings are loading.</p>
        )}
      </div>

      <SectionTitle title="Kimopax services" subtitle="Water, geotechnical, environmental and civil" to="/services" />
      <div className="mt-3 rounded-[24px] bg-navy px-5 py-5 text-white shadow-card">
        <p className="text-[10px] uppercase tracking-[0.2em] text-brand">Specialist support</p>
        <p className="mt-2 text-[15px] font-medium leading-snug">
          Need a borehole sited, a site assessed or a project engineered?
        </p>
        <p className="mt-1.5 text-[11px] font-light leading-relaxed text-white/60">
          Request a scoped quotation from the Kimopax technical team.
        </p>
        <button
          type="button"
          onClick={() => navigate({ to: "/services" })}
          className="mt-4 rounded-full bg-white px-4 py-2 text-[11px] font-semibold text-navy"
        >
          Explore services
        </button>
      </div>

      <LocationPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        current={location}
        onSelect={setLocation}
      />
    </div>
  );
}