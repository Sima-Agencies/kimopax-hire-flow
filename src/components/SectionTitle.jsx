import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

export default function SectionTitle({ title, subtitle, to, actionLabel = "See all" }) {
  return (
    <div className="mt-6 flex items-end justify-between">
      <div>
        <h3 className="text-[14px] font-semibold text-navy">{title}</h3>
        {subtitle && <p className="mt-0.5 text-[10.5px] font-light text-ink/45">{subtitle}</p>}
      </div>
      {to && (
        <Link to={to} className="flex items-center gap-0.5 text-[10.5px] font-medium text-brand">
          {actionLabel}
          <ChevronRight className="h-3 w-3" strokeWidth={2.4} />
        </Link>
      )}
    </div>
  );
}