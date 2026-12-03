const STYLES = {
  pending: "bg-sun/15 text-[#8a6a00]",
  confirmed: "bg-brand/10 text-brand-dark",
  preparing: "bg-brand/10 text-brand-dark",
  dispatched: "bg-brand/10 text-brand-dark",
  en_route: "bg-brand/10 text-brand-dark",
  on_site: "bg-[#EDE7FB] text-[#5B3FA8]",
  in_progress: "bg-grass/10 text-grass",
  collection: "bg-sun/15 text-[#8a6a00]",
  completed: "bg-grass/10 text-grass",
  cancelled: "bg-brick/10 text-brick",
  available: "bg-grass/10 text-grass",
  on_hire: "bg-sun/15 text-[#8a6a00]",
  maintenance: "bg-brick/10 text-brick",
  planning: "bg-sun/15 text-[#8a6a00]",
  active: "bg-grass/10 text-grass",
  new: "bg-sun/15 text-[#8a6a00]",
  contacted: "bg-brand/10 text-brand-dark",
  quoted: "bg-[#EDE7FB] text-[#5B3FA8]",
  closed: "bg-ink/5 text-ink/50",
};

export const STATUS_LABEL = {
  pending: "Awaiting supplier",
  confirmed: "Supplier confirmed",
  preparing: "Being prepared",
  dispatched: "Dispatched",
  en_route: "En route",
  on_site: "On site",
  in_progress: "In progress",
  collection: "Collection due",
  completed: "Completed",
  cancelled: "Cancelled",
  available: "Available",
  on_hire: "On hire",
  maintenance: "Maintenance",
  planning: "Planning",
  active: "Active",
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  closed: "Closed",
};

export default function StatusPill({ status, label }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-wide ${
        STYLES[status] || "bg-ink/5 text-ink/50"
      }`}
    >
      {label || STATUS_LABEL[status] || status}
    </span>
  );
}