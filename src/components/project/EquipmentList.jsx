import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import StatusPill from "@/components/StatusPill";
import { formatDate, formatZAR } from "@/lib/format";

export default function EquipmentList({ title, bookings, emptyText, action }) {
  return (
    <section className="mt-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[12.5px] font-semibold text-navy">{title}</p>
        {action}
      </div>
      {bookings.length === 0 ? (
        <p className="mt-2 rounded-2xl bg-sand px-4 py-5 text-center text-[10.5px] text-ink/45">{emptyText}</p>
      ) : (
        <div className="mt-2 space-y-2">
          {bookings.map((booking) => (
            <Link
              key={booking.id}
              to="/bookings/$bookingId"
              params={{ bookingId: booking.id }}
              className="flex items-center gap-3 rounded-[18px] border border-black/5 p-2.5 transition-colors hover:border-brand/30"
            >
              <Image
                src={booking.machinery_image}
                alt={booking.machinery_name}
                className="h-[54px] w-[64px] rounded-xl"
                fittingType="fill"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[11.5px] font-semibold text-navy">{booking.machinery_name}</p>
                  <StatusPill status={booking.status} />
                </div>
                <p className="truncate text-[9.5px] text-ink/45">
                  {formatDate(booking.start_date)} · {booking.hours}h · {formatZAR(booking.total)}
                </p>
                {booking.supplier_name && (
                  <p className="truncate text-[9.5px] text-ink/35">{booking.supplier_name}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}