import { Link } from "@tanstack/react-router";
import { ArrowRight, Truck } from "lucide-react";
import { Image } from "@/components/ui/image";
import StatusPill from "@/components/StatusPill";
import { formatDate, formatZAR } from "@/lib/format";

export default function ActiveBookingCard({ booking }) {
  return (
    <Link
      to="/bookings/$bookingId"
      params={{ bookingId: booking.id }}
      className="mt-3 block rounded-[24px] border border-black/[0.05] bg-white p-3 shadow-soft"
    >
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink/40">
          <Truck className="h-3 w-3" /> Active booking
        </p>
        <StatusPill status={booking.status} />
      </div>
      <div className="mt-2.5 flex items-center gap-3">
        <Image
          src={booking.machinery_image}
          alt={booking.machinery_name}
          className="h-[62px] w-[74px] rounded-2xl"
          fittingType="fill"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12.5px] font-semibold text-navy">{booking.machinery_name}</p>
          <p className="truncate text-[9.5px] text-ink/45">
            {booking.reference} · {formatDate(booking.start_date)}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-brand">{formatZAR(booking.total)}</p>
        </div>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-white">
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}