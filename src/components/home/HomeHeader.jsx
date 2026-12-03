import { Bell, ChevronDown, MapPin } from "lucide-react";

export default function HomeHeader({ greeting, name, initials, location, onOpenLocation, onOpenNotifications }) {
  return (
    <div className="flex items-start justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mist text-[13px] font-semibold text-navy ring-2 ring-white">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-light text-ink/45">{greeting},</p>
          <p className="truncate text-[17px] font-semibold leading-snug text-navy">Welcome, {name}</p>
          <button
            type="button"
            onClick={onOpenLocation}
            className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-brand transition-opacity hover:opacity-70"
          >
            <MapPin className="h-3 w-3" strokeWidth={2.2} />
            <span className="max-w-[190px] truncate">{location.label}</span>
            <ChevronDown className="h-3 w-3" strokeWidth={2.2} />
          </button>
        </div>
      </div>
      <button
        type="button"
        onClick={onOpenNotifications}
        aria-label="Notifications"
        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/5 bg-white text-navy shadow-soft transition-transform active:scale-95"
      >
        <Bell className="h-[18px] w-[18px]" strokeWidth={1.9} />
        <span className="absolute right-3 top-3 h-1.5 w-1.5 rounded-full bg-brick ring-2 ring-white" />
      </button>
    </div>
  );
}