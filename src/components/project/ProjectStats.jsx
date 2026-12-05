import StatusPill from "@/components/StatusPill";
import { formatZAR } from "@/lib/format";

function Tile({ label, value, children }) {
  return (
    <div className="rounded-2xl border border-black/5 p-3">
      <p className="text-[8.5px] uppercase tracking-wider text-ink/40">{label}</p>
      {children || <p className="mt-1 text-[14px] font-semibold text-navy">{value}</p>}
    </div>
  );
}

export default function ProjectStats({ project, activeCount, estimatedTotal, bookingCount }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
      <Tile label="Current status">
        <div className="mt-1.5">
          <StatusPill status={project.status} />
        </div>
      </Tile>
      <Tile label="Active equipment" value={activeCount} />
      <Tile label="Estimated total" value={formatZAR(estimatedTotal)} />
      <Tile label="Bookings" value={bookingCount} />
    </div>
  );
}