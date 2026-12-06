import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CalendarDays, ChevronRight, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import StatusPill from "@/components/StatusPill";
import { formatDate, formatZAR } from "@/lib/format";

export const Route = createFileRoute("/_authed/bookings/")({
  head: () => ({ meta: [{ title: "My bookings | Kimopax" }] }),
  component: BookingsPage,
});

const CLOSED = ["completed", "cancelled"];

function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const page = await base44.entities.Booking.list({ sort: "-created_date", limit: 50 });
        if (active) setBookings(page?.items || []);
      } catch {
        if (active) setBookings([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const active = bookings.filter((booking) => !CLOSED.includes(booking.status));
  const past = bookings.filter((booking) => CLOSED.includes(booking.status));

  return (
    <div className="pb-6">
      <div className="rounded-b-[30px] bg-navy px-5 pb-6 pt-7">
        <p className="text-[10px] uppercase tracking-[0.2em] text-brand">Rentals</p>
        <h1 className="mt-1 text-[22px] font-semibold text-white">Booking requests</h1>
        <p className="mt-1 text-[11px] font-light text-white/50">
          {active.length} active · {past.length} completed
        </p>
      </div>

      <div className="px-5 pt-5">
        {loading && (
          <div className="flex justify-center py-10 text-ink/40">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        )}

        {!loading && bookings.length === 0 && (
          <div className="rounded-[22px] bg-sand px-5 py-10 text-center">
            <CalendarDays className="mx-auto h-6 w-6 text-ink/30" />
            <p className="mt-3 text-[13px] font-semibold text-navy">No rentals yet</p>
            <p className="mt-1 text-[10.5px] text-ink/50">
              Submit a request from any machinery page. You’ll receive a booking reference by email.
            </p>
            <Link
              to="/machinery"
              className="mt-4 inline-block rounded-full bg-navy px-4 py-2 text-[11px] font-medium text-white"
            >
              Browse machinery
            </Link>
          </div>
        )}

        {active.length > 0 && (
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink/40">Active</p>
        )}
        <div className="space-y-2.5 md:grid md:grid-cols-2 md:gap-4 md:space-y-0">
          {active.map((booking) => (
            <BookingRow key={booking.id} booking={booking} />
          ))}
        </div>

        {past.length > 0 && (
          <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-wider text-ink/40">History</p>
        )}
        <div className="space-y-2.5 md:grid md:grid-cols-2 md:gap-4 md:space-y-0">
          {past.map((booking) => (
            <BookingRow key={booking.id} booking={booking} />
          ))}
        </div>
      </div>
    </div>
  );
}

function BookingRow({ booking }) {
  return (
    <Link
      to="/bookings/$bookingId"
      params={{ bookingId: booking.id }}
      className="flex items-center gap-3 rounded-[20px] border border-black/[0.04] bg-white p-2.5 shadow-soft"
    >
      <Image
        src={booking.machinery_image}
        alt={booking.machinery_name}
        className="h-[66px] w-[76px] shrink-0 rounded-2xl"
        fittingType="fill"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[12px] font-semibold text-navy">{booking.machinery_name}</p>
          <StatusPill status={booking.status} />
        </div>
        <p className="mt-0.5 truncate text-[9.5px] text-ink/45">
          {booking.reference} · {formatDate(booking.start_date)} · {booking.hours}h
        </p>
        <div className="mt-1 flex items-center justify-between">
          <p className="text-[11.5px] font-semibold text-navy">{formatZAR(booking.total)}</p>
          <span className="text-[9px] text-ink/35">{booking.supplier_name}</span>
        </div>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-ink/25" />
    </Link>
  );
}