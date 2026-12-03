import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { Image } from "@/components/ui/image";
import { formatZAR } from "@/lib/format";

export default function MachineryCard({ machine }) {
  return (
    <Link
      to="/machinery/$machineryId"
      params={{ machineryId: machine.id }}
      className="group block w-[168px] shrink-0 md:w-full md:min-w-0"
    >
      <div className="relative overflow-hidden rounded-[18px] bg-sand">
        <Image
          src={machine.image_url}
          alt={machine.name}
          className="h-[104px] w-full transition-transform duration-500 group-hover:scale-105 md:h-[155px]"
          fittingType="fill"
        />
        <span className="absolute left-2 top-2 rounded-full bg-white/92 px-2 py-0.5 text-[8.5px] font-semibold uppercase tracking-wide text-navy">
          {machine.category}
        </span>
      </div>
      <p className="mt-2 truncate text-[12.5px] font-semibold text-navy">{machine.name}</p>
      <div className="mt-0.5 flex items-center justify-between gap-1">
        <p className="text-[11.5px] font-semibold text-brand">
          {formatZAR(machine.hourly_rate)}
          <span className="text-[9px] font-normal text-ink/40">/hr</span>
        </p>
        <p className="flex items-center gap-0.5 text-[9.5px] text-ink/45">
          <MapPin className="h-2.5 w-2.5" />
          {Math.round(machine.distance_km)} km
        </p>
      </div>
    </Link>
  );
}