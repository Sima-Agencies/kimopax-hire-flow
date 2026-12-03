import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronRight,
  FolderOpen,
  LogOut,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import StatusPill from "@/components/StatusPill";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/profile")({
  head: () => ({ meta: [{ title: "My profile | Kimopax" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [projects, setProjects] = useState([]);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    let active = true;
    (async () => {
      const [bookingPage, projectPage, requestPage] = await Promise.all([
        base44.entities.Booking.list({ sort: "-created_date", limit: 50 }).catch(() => ({ items: [] })),
        base44.entities.Project.list({ sort: "-created_date", limit: 50 }).catch(() => ({ items: [] })),
        base44.entities.ServiceRequest.list({ sort: "-created_date", limit: 20 }).catch(() => ({ items: [] })),
      ]);
      if (!active) return;
      setBookings(bookingPage?.items || []);
      setProjects(projectPage?.items || []);
      setRequests(requestPage?.items || []);
    })();
    return () => {
      active = false;
    };
  }, []);

  const name = user?.full_name || "Kimopax customer";
  const initials =
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "KX";
  const activeBookings = bookings.filter((booking) => !["completed", "cancelled"].includes(booking.status));

  return (
    <div className="pb-6 md:mx-auto md:max-w-3xl">
      <div className="rounded-b-[30px] bg-navy px-5 pb-10 pt-8">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-[16px] font-semibold text-white ring-2 ring-white/15">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[16px] font-semibold text-white">{name}</p>
            <p className="flex items-center gap-1 truncate text-[10.5px] text-white/50">
              <Mail className="h-3 w-3" /> {user?.email}
            </p>
          </div>
        </div>
      </div>

      <div className="-mt-6 px-5">
        <div className="grid grid-cols-3 rounded-[22px] bg-white px-2 py-4 shadow-card">
          <Stat label="Bookings" value={bookings.length} />
          <Stat label="Active" value={activeBookings.length} divider />
          <Stat label="Projects" value={projects.length} divider />
        </div>

        <div className="mt-4 space-y-1.5">
          <MenuRow
            icon={FolderOpen}
            label="My projects"
            description="Sites, rentals and spend"
            onClick={() => navigate({ to: "/projects" })}
          />
          <MenuRow
            icon={CalendarDays}
            label="My bookings"
            description="Track rentals and quotations"
            onClick={() => navigate({ to: "/bookings" })}
          />
          <MenuRow
            icon={Sparkles}
            label="Kimopax services"
            description="Boreholes, geotech and environmental"
            onClick={() => navigate({ to: "/services" })}
          />
        </div>

        <div className="mt-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink/40">Service enquiries</p>
          {requests.length === 0 ? (
            <p className="mt-2 rounded-2xl bg-sand px-4 py-4 text-[10.5px] text-ink/45">
              No enquiries yet. Request a quotation from any service page.
            </p>
          ) : (
            <div className="mt-2 space-y-2">
              {requests.slice(0, 4).map((request) => (
                <div key={request.id} className="flex items-center justify-between rounded-2xl border border-black/5 px-3.5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[11.5px] font-medium text-navy">{request.service_name}</p>
                    <p className="truncate text-[9.5px] text-ink/45">{request.site_location || "Site not specified"}</p>
                  </div>
                  <StatusPill status={request.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-5 rounded-[22px] bg-sand px-4 py-4">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-navy">
            <ShieldCheck className="h-3.5 w-3.5 text-grass" /> POPIA and privacy
          </p>
          <p className="mt-1 text-[9.5px] leading-relaxed text-ink/50">
            Your location is only used to calculate delivery distances and is never shown to other customers. Site
            details are shared only with the supplier you book.
          </p>
        </div>

        <button
          type="button"
          onClick={() => logout()}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-black/10 py-3 text-[11.5px] font-medium text-ink/60"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </button>

        <p className="mt-4 text-center text-[9px] text-ink/30">
          Kimopax · Your future in safe hands
        </p>
      </div>
    </div>
  );
}

function Stat({ label, value, divider }) {
  return (
    <div className={`text-center ${divider ? "border-l border-black/5" : ""}`}>
      <p className="text-[17px] font-semibold text-navy">{value}</p>
      <p className="text-[9px] uppercase tracking-wider text-ink/40">{label}</p>
    </div>
  );
}

function MenuRow({ icon: Icon, label, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border border-black/5 px-3.5 py-3 text-left"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mist text-navy">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11.5px] font-medium text-navy">{label}</span>
        <span className="block truncate text-[9.5px] text-ink/45">{description}</span>
      </span>
      <ChevronRight className="h-4 w-4 text-ink/25" />
    </button>
  );
}