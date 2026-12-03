import { Clock, MapPinned, Truck } from "lucide-react";

const ICONS = { truck: Truck, suppliers: MapPinned, clock: Clock };

export default function OverviewCard({ items }) {
  return (
    <div className="mt-4 rounded-[24px] bg-mist/70 px-5 py-4 md:mt-0 md:flex-1 md:px-6 md:py-5">
      <div className="flex items-center justify-between">
        <p className="text-[12.5px] font-semibold text-navy">Availability overview</p>
        <span className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider text-grass">
          <span className="h-1.5 w-1.5 rounded-full bg-grass" />
          Live
        </span>
      </div>
      <div className="mt-4 grid grid-cols-3">
        {items.map((item, index) => {
          const Icon = ICONS[item.icon] || Truck;
          return (
            <div
              key={item.label}
              className={index > 0 ? "border-l border-white/70 pl-3" : "pr-3"}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-brand shadow-soft">
                <Icon className="h-3.5 w-3.5" strokeWidth={2.1} />
              </span>
              <p className="mt-2 text-[15px] font-semibold leading-none text-navy">{item.value}</p>
              <p className="mt-1 text-[9.5px] leading-tight text-ink/50">{item.label}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}