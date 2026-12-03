import { Link, useRouterState } from "@tanstack/react-router";
import { CalendarDays, FolderOpen, Home, Truck, User, Wrench } from "lucide-react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

const ITEMS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/machinery", label: "Machinery", icon: Truck },
  { to: "/bookings", label: "Bookings", icon: CalendarDays },
  { to: "/projects", label: "Projects", icon: FolderOpen },
  { to: "/services", label: "Services", icon: Wrench },
  { to: "/profile", label: "Profile", icon: User },
];

export default function DesktopNav() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return (
    <header className="sticky top-0 z-40 hidden items-center justify-between gap-4 border-b border-border bg-background/95 px-6 py-4 backdrop-blur-xl md:flex lg:px-8">
      <Link to="/" aria-label="Kimopax home" className="shrink-0">
        <Image src="https://media.base44.com/images/public/6b110d008c30eec8d7e3bf06/410f361940c3c568d99a13b4f8df1a7c_kimopax_logo.png" alt="Kimopax" fittingType="fit" className="h-10 w-28 lg:w-36" />
      </Link>
      <nav aria-label="Main navigation" className="flex items-center gap-1">
        {ITEMS.map(({ to, label, icon: Icon }) => {
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
          return <Link key={to} to={to} aria-current={active ? "page" : undefined} className={cn("flex items-center gap-2 rounded-full px-3 py-2.5 text-xs font-medium transition-colors lg:px-4 lg:text-[13px]", active ? "bg-navy text-primary-foreground" : "text-ink/60 hover:bg-sand hover:text-navy")}><Icon className="hidden h-4 w-4 lg:block" />{label}</Link>;
        })}
      </nav>
    </header>
  );
}