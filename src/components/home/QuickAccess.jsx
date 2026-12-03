import { Link } from "@tanstack/react-router";
import { Droplets, FileText, Truck, MapPin } from "lucide-react";

const ACTIONS = [
  { label: "Hire Machinery", icon: Truck, to: "/machinery" },
  { label: "Borehole Services", icon: Droplets, to: "/services/water-borehole" },
  { label: "Request a Quote", icon: FileText, to: "/services" },
  { label: "Track Delivery", icon: MapPin, to: "/bookings" },
];

export default function QuickAccess() {
  return (
    <div className="mt-4 rounded-[24px] border border-black/[0.04] bg-white px-3 py-4 shadow-soft md:py-5">
      <div className="grid grid-cols-4">
        {ACTIONS.map(({ label, icon: Icon, to }) => (
          <Link key={label} to={to} className="group flex flex-col items-center gap-2">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-mist/80 text-navy transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
            </span>
            <span className="px-1 text-center text-[9.5px] font-medium leading-tight text-ink/60">
              {label}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}