import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function isoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function AvailabilityCalendar({ startDate, endDate, onChange, busyDates = [], loading = false }) {
  const [cursor, setCursor] = useState(null);
  const [todayIso, setTodayIso] = useState("");

  useEffect(() => {
    const now = new Date();
    setTodayIso(isoDate(now));
    setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
  }, []);

  if (!cursor) return <div className="mt-2 h-[300px] rounded-[20px] border border-black/5 bg-sand/60" />;

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const leading = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [...Array.from({ length: leading }, () => null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];
  const currentMonthKey = `${year}-${String(month + 1).padStart(2, "0")}`;
  const atCurrentMonth = currentMonthKey <= todayIso.slice(0, 7);

  const selectDay = (key) => {
    if (!startDate || (startDate && endDate)) {
      onChange(key, "");
      return;
    }
    if (key < startDate) {
      onChange(key, "");
      return;
    }
    onChange(startDate, key);
  };

  return (
    <div className="mt-2 rounded-[20px] border border-black/5 p-4 md:p-5">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold text-navy">{MONTHS[month]} {year}</p>
        <div className="flex items-center gap-1">
          {loading && <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin text-ink/35" />}
          <button type="button" aria-label="Previous month" disabled={atCurrentMonth} onClick={() => setCursor(new Date(year, month - 1, 1))} className="flex h-8 w-8 items-center justify-center rounded-full border border-black/5 text-navy hover:bg-sand disabled:opacity-30">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Next month" onClick={() => setCursor(new Date(year, month + 1, 1))} className="flex h-8 w-8 items-center justify-center rounded-full border border-black/5 text-navy hover:bg-sand">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1.5">
        {WEEKDAYS.map((day, index) => <p key={`${day}-${index}`} className="py-1 text-center text-[10px] font-semibold uppercase text-ink/30">{day}</p>)}
        {cells.map((day, index) => {
          if (!day) return <span key={`blank-${index}`} />;
          const key = isoDate(new Date(year, month, day));
          const past = key < todayIso;
          const busy = busyDates.includes(key);
          const inRange = startDate && endDate && key > startDate && key < endDate;
          const selected = startDate === key || endDate === key;
          return (
            <button key={key} type="button" disabled={past || busy} onClick={() => selectDay(key)} aria-pressed={selected || Boolean(inRange)} className={`flex h-10 items-center justify-center rounded-xl text-[12px] font-medium transition-colors md:h-12 ${selected ? "bg-navy text-white" : inRange ? "rounded-none bg-mist text-navy" : busy ? "bg-brick/5 text-brick/40 line-through" : past ? "text-ink/20" : "text-navy hover:bg-mist"}`}>
              {day}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-black/5 pt-3">
        <span className="flex items-center gap-1.5 text-[10px] text-ink/45"><span className="h-2 w-2 rounded-full bg-brand" /> Available</span>
        <span className="flex items-center gap-1.5 text-[10px] text-ink/45"><span className="h-2 w-2 rounded-full bg-brick" /> Already booked</span>
        <span className="ml-auto text-[10px] text-ink/45">{startDate && endDate ? "Select a new start date to change your range" : "Choose a start date, then an end date"}</span>
      </div>
    </div>
  );
}
