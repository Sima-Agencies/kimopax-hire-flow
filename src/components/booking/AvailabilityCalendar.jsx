import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function isoDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export default function AvailabilityCalendar({ value, onChange, busyDates = [], loading = false }) {
  const [cursor, setCursor] = useState(null);
  const [todayIso, setTodayIso] = useState("");

  useEffect(() => {
    const now = new Date();
    setTodayIso(isoDate(now));
    setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
  }, []);

  if (!cursor) {
    return <div className="mt-2 h-[262px] rounded-[20px] border border-black/5 bg-sand/60" />;
  }

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const leading = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: leading }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const currentMonthKey = `${year}-${String(month + 1).padStart(2, "0")}`;
  const atCurrentMonth = currentMonthKey <= todayIso.slice(0, 7);

  return (
    <div className="mt-2 rounded-[20px] border border-black/5 p-3">
      <div className="flex items-center justify-between">
        <p className="text-[11.5px] font-semibold text-navy">
          {MONTHS[month]} {year}
        </p>
        <div className="flex items-center gap-1">
          {loading && <Loader2 className="mr-1 h-3 w-3 animate-spin text-ink/35" />}
          <button
            type="button"
            aria-label="Previous month"
            disabled={atCurrentMonth}
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-black/5 text-navy transition-colors hover:bg-sand disabled:opacity-30"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-black/5 text-navy transition-colors hover:bg-sand"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-7 gap-1">
        {WEEKDAYS.map((day, index) => (
          <p key={`${day}-${index}`} className="text-center text-[8.5px] font-semibold uppercase text-ink/30">
            {day}
          </p>
        ))}
        {cells.map((day, index) => {
          if (!day) return <span key={`blank-${index}`} />;
          const key = isoDate(new Date(year, month, day));
          const past = key < todayIso;
          const busy = busyDates.includes(key);
          const selected = value === key;
          return (
            <button
              key={key}
              type="button"
              disabled={past || busy}
              onClick={() => onChange(key)}
              className={`flex h-8 items-center justify-center rounded-lg text-[11px] font-medium transition-colors ${
                selected
                  ? "bg-navy text-white"
                  : busy
                    ? "bg-brick/5 text-brick/40 line-through"
                    : past
                      ? "text-ink/20"
                      : "text-navy hover:bg-mist"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex items-center gap-4 border-t border-black/5 pt-2">
        <span className="flex items-center gap-1.5 text-[9px] text-ink/45">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" /> Available
        </span>
        <span className="flex items-center gap-1.5 text-[9px] text-ink/45">
          <span className="h-1.5 w-1.5 rounded-full bg-brick" /> Already booked
        </span>
      </div>
    </div>
  );
}