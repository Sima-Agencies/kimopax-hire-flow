import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export default function TopBar({ title, subtitle, right, onBack, light = false }) {
  const navigate = useNavigate();
  return (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={onBack || (() => navigate({ to: "/" }))}
        aria-label="Back"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-transform active:scale-95 ${
          light ? "border-white/15 bg-white/10 text-white" : "border-black/5 bg-white text-navy shadow-soft"
        }`}
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2.2} />
      </button>
      <div className="min-w-0 flex-1 text-center">
        <p className={`truncate text-[13px] font-semibold ${light ? "text-white" : "text-navy"}`}>{title}</p>
        {subtitle && (
          <p className={`truncate text-[10px] font-light ${light ? "text-white/50" : "text-ink/40"}`}>{subtitle}</p>
        )}
      </div>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center">{right}</div>
    </div>
  );
}