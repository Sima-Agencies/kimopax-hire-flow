import { Link, useRouterState } from "@tanstack/react-router";
import { CalendarDays, Home, Truck, User, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/machinery", label: "Machinery", icon: Truck },
  { to: "/bookings", label: "Bookings", icon: CalendarDays },
  { to: "/services", label: "Services", icon: Wrench },
  { to: "/profile", label: "Profile", icon: User },
];

export default function BottomNav() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-4 md:hidden">
      <nav className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-black/5 bg-white/95 px-1.5 py-1.5 shadow-float backdrop-blur-xl">
        {ITEMS.map(({ to, label, icon: Icon }) => {
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              aria-label={label}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-2.5 text-[11px] font-medium transition-all duration-300",
                active ? "bg-navy text-white shadow-md" : "text-ink/40 hover:text-navy"
              )}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={active ? 2.1 : 1.8} />
              {active && <span className="whitespace-nowrap">{label}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}