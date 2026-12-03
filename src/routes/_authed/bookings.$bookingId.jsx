import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { Download, Loader2, MapPin, Phone, Truck } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import StatusPill from "@/components/StatusPill";
import TopBar from "@/components/TopBar";
import { formatDate, formatZAR } from "@/lib/format";
import { downloadQuotation } from "@/lib/quotation";

const SupplierMap = lazy(() => import("@/components/machinery/SupplierMap"));

export const Route = createFileRoute("/_authed/bookings/$bookingId")({
  head: () => ({ meta: [{ title: "Track booking | Kimopax" }] }),
  component: BookingDetail,
});

const STAGES = [
  { key: "pending", label: "Request received", note: "Sent to the supplier" },
  { key: "confirmed", label: "Supplier confirmed", note: "Availability checked" },
  { key: "preparing", label: "Machinery being prepared", note: "Checks and loading" },
  { key: "dispatched", label: "Dispatched", note: "Left the depot" },
  { key: "en_route", label: "En route", note: "On the way to site" },
  { key: "on_site", label: "Arrived at site", note: "Ready to work" },
  { key: "in_progress", label: "Rental in progress", note: "Machine on hire" },
  { key: "collection", label: "Collection scheduled", note: "Return arranged" },
  { key: "completed", label: "Rental completed", note: "Closed off" },
];

function BookingDetail() {
  const { bookingId } = Route.useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const record = await base44.entities.Booking.get(bookingId);
        if (active) setBooking(record);
      } catch {
        if (active) setBooking(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [bookingId]);

  const cancel = async () => {
    setCancelling(true);
    try {
      const updated = await base44.entities.Booking.update(bookingId, { status: "cancelled" });
      setBooking(updated);
      toast("Booking cancelled");
    } catch {
      toast("The booking could not be cancelled");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center text-ink/40">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="px-5 pt-20 text-center">
        <p className="text-[14px] font-semibold text-navy">Booking not found</p>
        <Link to="/bookings" className="mt-3 inline-block rounded-full bg-navy px-4 py-2 text-[11px] text-white">
          My bookings
        </Link>
      </div>
    );
  }

  const cancelled = booking.status === "cancelled";
  const stageIndex = STAGES.findIndex((stage) => stage.key === booking.status);
  const canCancel = ["pending", "confirmed"].includes(booking.status);

  return (
    <div className="pb-8 md:mx-auto md:max-w-4xl">
      <div className="rounded-b-[26px] bg-navy px-5 pb-5 pt-6">
        <TopBar
          light
          title={booking.reference}
          subtitle={booking.supplier_name}
          onBack={() => navigate({ to: "/bookings" })}
        />
        <div className="mt-4 flex items-center justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-wider text-white/40">Estimated total</p>
            <p className="text-[19px] font-semibold text-white">{formatZAR(booking.total)}</p>
          </div>
          <StatusPill status={booking.status} />
        </div>
      </div>

      <div className="px-5 pt-4">
        <div className="flex items-center gap-3 rounded-[20px] border border-black/5 p-2.5">
          <Image
            src={booking.machinery_image}
            alt={booking.machinery_name}
            className="h-[62px] w-[72px] rounded-2xl"
            fittingType="fill"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-semibold text-navy">{booking.machinery_name}</p>
            <p className="truncate text-[10px] text-ink/45">
              {formatDate(booking.start_date)} at {booking.start_time} · {booking.hours} hours
            </p>
            <p className="truncate text-[10px] text-ink/45">
              <MapPin className="mr-1 inline h-2.5 w-2.5" />
              {booking.delivery_address}
            </p>
          </div>
        </div>

        {!cancelled && (
          <div className="mt-5">
            <p className="text-[12.5px] font-semibold text-navy">Progress</p>
            <div className="mt-3 space-y-0">
              {STAGES.map((stage, index) => {
                const done = index < stageIndex;
                const current = index === stageIndex;
                return (
                  <div key={stage.key} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                          done
                            ? "border-brand bg-brand text-white"
                            : current
                              ? "border-navy bg-white"
                              : "border-black/10 bg-white"
                        }`}
                      >
                        {done && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                        {current && <span className="h-1.5 w-1.5 rounded-full bg-navy" />}
                      </span>
                      {index < STAGES.length - 1 && (
                        <span className={`h-8 w-0.5 ${done ? "bg-brand" : "bg-black/10"}`} />
                      )}
                    </div>
                    <div className="pb-1">
                      <p className={`text-[11.5px] ${current ? "font-semibold text-navy" : done ? "text-ink/70" : "text-ink/35"}`}>
                        {stage.label}
                      </p>
                      <p className="text-[9.5px] text-ink/35">{stage.note}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-2 rounded-xl bg-sand px-3 py-2 text-[9.5px] leading-relaxed text-ink/45">
              Status updates are confirmed by the supplier. Live transporter tracking is shown once dispatch data is
              available.
            </p>
          </div>
        )}

        {cancelled && (
          <div className="mt-4 rounded-2xl bg-brick/10 px-4 py-3 text-[11px] text-brick">
            This booking was cancelled. Transport charges may still apply if the machine had been dispatched.
          </div>
        )}

        <div className="mt-5">
          <ClientOnly fallback={<div className="h-[220px] rounded-[24px] bg-sand" />}>
            <Suspense fallback={<div className="h-[220px] rounded-[24px] bg-sand" />}>
              <SupplierMap
                center={{ lat: booking.delivery_lat, lng: booking.delivery_lng }}
                markers={[]}
                height={220}
                zoom={10}
              />
            </Suspense>
          </ClientOnly>
          <p className="mt-1.5 text-[9px] text-ink/40">Delivery site · {booking.distance_km} km from the depot</p>
        </div>

        <div className="mt-5 rounded-[22px] border border-black/5 p-4">
          <p className="text-[12px] font-semibold text-navy">Cost breakdown</p>
          <div className="mt-2.5 space-y-1.5">
            <Line label={`Rental · ${booking.hours} hours`} value={formatZAR(booking.rental_subtotal)} />
            <Line label="Delivery" value={formatZAR(booking.delivery_cost)} />
            {booking.collection_cost > 0 && <Line label="Collection" value={formatZAR(booking.collection_cost)} />}
            {booking.operator_cost > 0 && <Line label="Operator" value={formatZAR(booking.operator_cost)} />}
            <Line label="Subtotal excl. VAT" value={formatZAR(booking.subtotal_excl_vat)} />
            <Line label="VAT (15%)" value={formatZAR(booking.vat_amount)} />
          </div>
          <div className="mt-2.5 flex items-center justify-between border-t border-black/5 pt-2.5">
            <p className="text-[11.5px] font-semibold text-navy">Estimated total</p>
            <p className="text-[14px] font-semibold text-brand">{formatZAR(booking.total)}</p>
          </div>
        </div>

        <div className="mt-3 rounded-[22px] bg-sand px-4 py-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Supplier</p>
          <p className="mt-1 text-[12px] font-medium text-navy">{booking.supplier_name}</p>
          <p className="mt-2 flex items-center gap-1.5 text-[10.5px] text-ink/55">
            <Truck className="h-3 w-3" /> {booking.contact_name} · {booking.contact_phone}
          </p>
          {booking.site_notes && (
            <p className="mt-2 text-[10px] leading-relaxed text-ink/50">Site notes: {booking.site_notes}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => downloadQuotation(booking)}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-navy py-3 text-[12px] font-semibold text-white"
        >
          <Download className="h-3.5 w-3.5" /> Download quotation
        </button>

        {canCancel && (
          <button
            type="button"
            onClick={cancel}
            disabled={cancelling}
            className="mt-2 w-full rounded-full border border-brick/30 py-3 text-[11.5px] font-medium text-brick disabled:opacity-50"
          >
            {cancelling ? "Cancelling" : "Cancel booking"}
          </button>
        )}

        <a
          href={`tel:${booking.contact_phone}`}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-full border border-black/10 py-3 text-[11.5px] font-medium text-ink/60"
        >
          <Phone className="h-3.5 w-3.5" /> Call the supplier
        </a>
      </div>
    </div>
  );
}

function Line({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <p className="text-[10.5px] text-ink/50">{label}</p>
      <p className="text-[10.5px] font-medium text-navy">{value}</p>
    </div>
  );
}