import { formatZAR } from "@/lib/format";

function Line({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <p className="text-[10.5px] text-ink/50">{label}</p>
      <p className="text-[10.5px] font-medium text-navy">{formatZAR(value)}</p>
    </div>
  );
}

export default function ProjectExpenditure({ bookings }) {
  const sums = bookings.reduce(
    (total, booking) => ({
      rental: total.rental + (Number(booking.rental_subtotal) || 0),
      delivery: total.delivery + (Number(booking.delivery_cost) || 0),
      collection: total.collection + (Number(booking.collection_cost) || 0),
      operator: total.operator + (Number(booking.operator_cost) || 0),
      vat: total.vat + (Number(booking.vat_amount) || 0),
      total: total.total + (Number(booking.total) || 0),
    }),
    { rental: 0, delivery: 0, collection: 0, operator: 0, vat: 0, total: 0 }
  );

  return (
    <div className="rounded-[22px] border border-black/5 p-4">
      <p className="text-[12.5px] font-semibold text-navy">Estimated expenditure</p>
      <p className="mt-0.5 text-[9.5px] text-ink/40">
        Across {bookings.length} booking{bookings.length === 1 ? "" : "s"}, including VAT
      </p>
      <div className="mt-3 space-y-1.5">
        <Line label="Machine hire" value={sums.rental} />
        <Line label="Delivery" value={sums.delivery} />
        {sums.collection > 0 && <Line label="Collection" value={sums.collection} />}
        {sums.operator > 0 && <Line label="Operators" value={sums.operator} />}
        <Line label="VAT (15%)" value={sums.vat} />
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-3">
        <p className="text-[11.5px] font-semibold text-navy">Estimated total</p>
        <p className="text-[15px] font-semibold text-brand">{formatZAR(sums.total)}</p>
      </div>
      <p className="mt-2 text-[9px] leading-relaxed text-ink/40">
        Estimates update as bookings are confirmed and final supplier rates come in.
      </p>
    </div>
  );
}