import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, ChevronLeft, Loader2, MapPin } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import TopBar from "@/components/TopBar";
import { readLocalBookings, readLocalProfile, saveLocalBooking } from "@/lib/local-profile";
import { formatZAR } from "@/lib/format";
import { roadDistanceKm, travelMinutes } from "@/lib/geo";
import { buildQuote } from "@/lib/pricing";
import { getMachineAvailability } from "@/lib/server-fns";
import AvailabilityCalendar from "@/components/booking/AvailabilityCalendar";
import LocationPicker from "@/components/home/LocationPicker";
import { useSiteLocation } from "@/hooks/useSiteLocation";

export const Route = createFileRoute("/_site/book/$machineryId")({
  validateSearch: (search) => ({ mode: search.mode === "quote" ? "quote" : "book" }),
  head: () => ({ meta: [{ title: "Book machinery | Kimopax" }] }),
  component: BookingPage,
});

const STEPS = ["Rental", "Site", "Review"];

function BookingPage() {
  const { machineryId } = Route.useParams();
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const { location, setLocation } = useSiteLocation();
  const fetchAvailability = useServerFn(getMachineAvailability);

  const [machine, setMachine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null);
  const [error, setError] = useState("");
  const [busyDates, setBusyDates] = useState([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(true);
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [time, setTime] = useState("07:00");
  const [hours, setHours] = useState(8);
  const [withOperator, setWithOperator] = useState(false);
  const [includeCollection, setIncludeCollection] = useState(true);
  const [address, setAddress] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [projectName, setProjectName] = useState("");

  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const followingDay = new Date(tomorrow);
    followingDay.setDate(followingDay.getDate() + 1);
    setStartDate(toLocalIsoDate(tomorrow));
    setEndDate(toLocalIsoDate(followingDay));
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const record = await base44.entities.Machinery.get(machineryId);
        if (!active) return;
        setMachine(record);
      } catch {
        if (active) setMachine(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [machineryId]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const result = await fetchAvailability({ data: { machineryId } });
        if (active) setBusyDates(result?.busyDates || []);
      } catch {
        if (active) setBusyDates([]);
      } finally {
        if (active) setAvailabilityLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [machineryId, fetchAvailability]);

  useEffect(() => {
    const profile = readLocalProfile();
    if (profile?.full_name) setContactName((value) => value || profile.full_name);
    if (profile?.email) setContactEmail((value) => value || profile.email);
    if (profile?.phone) setContactPhone((value) => value || profile.phone);
  }, []);

  const distanceKm = useMemo(() => {
    if (!machine) return 0;
    return roadDistanceKm(location, { lat: machine.lat, lng: machine.lng });
  }, [machine, location]);

  const durationDays = useMemo(() => {
    if (!startDate || !endDate || endDate < startDate) return 0;
    return Math.floor((Date.parse(`${endDate}T00:00:00Z`) - Date.parse(`${startDate}T00:00:00Z`)) / 86400000) + 1;
  }, [startDate, endDate]);
  const rangeHasUnavailableDate = useMemo(() => {
    if (!startDate || !endDate) return false;
    const liveConflict = busyDates.some((day) => day >= startDate && day <= endDate);
    const localConflict = readLocalBookings().some((booking) =>
      booking.machinery_id === machineryId && booking.status !== "cancelled" &&
      startDate <= (booking.end_date || booking.start_date) && endDate >= booking.start_date
    );
    return liveConflict || localConflict;
  }, [busyDates, startDate, endDate, machineryId]);

  const quote = useMemo(() => {
    if (!machine) return null;
    return buildQuote({ machine, hours: hours * Math.max(durationDays, 1), distanceKm, withOperator, includeCollection });
  }, [machine, hours, durationDays, distanceKm, withOperator, includeCollection]);

  const canContinue =
    step === 0
      ? Boolean(startDate && endDate) && durationDays > 0 && hours > 0 && !rangeHasUnavailableDate
      : step === 1
        ? address.trim().length > 3 && contactName.trim().length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail) && contactPhone.trim().length > 5
        : true;

  const submit = async () => {
    if (!machine) return;
    setSubmitting(true);
    setError("");
    try {
      if (rangeHasUnavailableDate) throw new Error("Those dates are no longer available. Choose another range.");
      const booking = {
        id: `local-${Date.now()}`,
        reference: `KX-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
        machinery_id: machine.id,
        machinery_name: machine.name,
        machinery_image: machine.image_url,
        supplier_name: machine.supplier_name,
        start_date: startDate,
        end_date: endDate,
        start_time: time,
        days: durationDays,
        hours: quote.billableHours,
        delivery_address: address,
        delivery_lat: location.lat,
        delivery_lng: location.lng,
        contact_name: contactName,
        contact_email: contactEmail,
        contact_phone: contactPhone,
        site_notes: notes,
        project_name: projectName,
        with_operator: withOperator,
        include_collection: includeCollection,
        total: quote.total,
        status: "pending-local",
        saved_at: new Date().toISOString(),
      };
      saveLocalBooking(booking);
      setConfirmed(booking);
      setStep(3);
    } catch (submitError) {
      setError(submitError?.message || "Could not save this request on the device. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center text-ink/40">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (!machine || !quote) {
    return (
      <div className="px-5 pt-20 text-center">
        <p className="text-[14px] font-semibold text-navy">This machine is no longer available</p>
        <Link to="/machinery" className="mt-3 inline-block rounded-full bg-navy px-4 py-2 text-[11px] text-white">
          Back to marketplace
        </Link>
      </div>
    );
  }

  if (step === 3 && confirmed) {
    return (
      <div className="px-5 pb-10 pt-16 md:mx-auto md:max-w-3xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-grass/10 text-grass">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-center text-[19px] font-semibold text-navy">
          {mode === "quote" ? "Quote saved on this device" : "Request saved on this device"}
        </h1>
        <p className="mt-2 text-center text-[11.5px] font-light leading-relaxed text-ink/55">
          Reference {confirmed.reference}. This request is saved only in this browser on this device.
        </p>

        <div className="mt-6 rounded-[22px] border border-black/5 p-4">
          <div className="flex items-center gap-3">
            <Image src={confirmed.machinery_image} alt={confirmed.machinery_name} className="h-14 w-16 rounded-xl" />
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold text-navy">{confirmed.machinery_name}</p>
              <p className="truncate text-[10px] text-ink/45">{confirmed.supplier_name}</p>
              <p className="text-[10px] text-ink/45">
                {confirmed.start_date} – {confirmed.end_date || confirmed.start_date} · {confirmed.days || 1} day(s)
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-3">
            <p className="text-[11px] text-ink/50">Estimated total</p>
            <p className="text-[14px] font-semibold text-navy">{formatZAR(confirmed.total)}</p>
          </div>
          <p className="mt-3 rounded-xl bg-mist px-3 py-2 text-[10px] leading-relaxed text-ink/55">
            Save reference {confirmed.reference} for follow-up. Kimopax has not been notified; please contact the team separately to submit this request. No payment has been collected.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate({ to: "/machinery" })}
          className="mt-2 w-full rounded-full border border-black/10 py-3 text-[12px] font-medium text-ink/60"
        >
          Keep browsing machinery
        </button>
      </div>
    );
  }

  return (
    <div className="pb-40 md:mx-auto md:w-full md:max-w-[1440px] md:pb-28">
      <div className="rounded-b-[26px] bg-navy px-5 pb-5 pt-6 md:mx-8 md:mt-6 md:rounded-[26px] md:px-8">
        <TopBar
          light
          title={mode === "quote" ? "Request a quotation" : "Book machinery"}
          subtitle={machine.name}
          onBack={() => (step === 0 ? navigate({ to: "/machinery/$machineryId", params: { machineryId } }) : setStep(step - 1))}
        />
        <div className="mt-4 flex items-center gap-1.5">
          {STEPS.map((label, index) => (
            <div key={label} className="flex-1">
              <div className={`h-1 rounded-full ${index <= step ? "bg-brand" : "bg-white/15"}`} />
              <p className={`mt-1.5 text-[8.5px] ${index <= step ? "text-white" : "text-white/35"}`}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5 pt-5 md:px-8">
        {step === 0 && (
          <>
            <div className="flex gap-3 rounded-[20px] border border-black/5 p-2.5">
              <Image src={machine.image_url} alt={machine.name} className="h-[70px] w-[82px] rounded-2xl" />
              <div className="min-w-0 flex-1 py-1">
                <p className="truncate text-[12.5px] font-semibold text-navy">{machine.name}</p>
                <p className="truncate text-[10px] text-ink/45">{machine.supplier_name}</p>
                <p className="mt-1 text-[12px] font-semibold text-brand">
                  {formatZAR(machine.hourly_rate)}
                  <span className="text-[9px] font-normal text-ink/40">/hour</span>
                </p>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Choose your rental dates</p>
                <p className="text-[9.5px] text-ink/40">Select a start date, then an end date</p>
              </div>
              <AvailabilityCalendar
                startDate={startDate}
                endDate={endDate}
                onChange={(start, end) => {
                  setStartDate(start);
                  setEndDate(end);
                }}
                busyDates={busyDates}
                loading={availabilityLoading}
              />
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Start time</p>
                  <input
                    type="time"
                    value={time}
                    onChange={(event) => setTime(event.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-black/10 px-3 text-[12px] text-navy"
                  />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Rental period</p>
                  <p className="mt-1.5 flex h-11 items-center rounded-xl bg-sand px-3 text-[11px] font-medium text-navy">
                    {startDate && endDate ? `${startDate} – ${endDate}` : "Choose start and end dates"}
                  </p>
                </div>
              </div>
              {rangeHasUnavailableDate && (
                <p className="mt-2 rounded-xl bg-brick/10 px-3 py-2 text-[10px] text-brick">
                  Part of that date range is already booked. Choose a different range or machine.
                </p>
              )}
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Working hours per day</p>
                <p className="text-[12px] font-semibold text-navy">{hours} hours/day</p>
              </div>
              <input
                type="range"
                min={1}
                max={24}
                step={1}
                value={hours}
                onChange={(event) => setHours(Number(event.target.value))}
                className="mt-2 w-full accent-[#249BC5]"
              />
              <div className="mt-1 flex gap-1.5">
                {[4, 8, 10, 12].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setHours(preset)}
                    className={`rounded-full px-3 py-1.5 text-[10px] font-medium ${
                      hours === preset ? "bg-navy text-white" : "bg-sand text-ink/55"
                    }`}
                  >
                    {preset}h/day
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[9.5px] text-ink/40">Estimated hire: {durationDays || 0} day(s) · {hours * durationDays} total hours. Minimum hire is {machine.min_hours} hours per booking.</p>
            </div>

            <ToggleRow
              label="Include an operator"
              description={
                machine.operator_available
                  ? machine.operator_rate > 0
                    ? `${formatZAR(machine.operator_rate)} per hour`
                    : "Included with this machine"
                  : "No operator available for this machine"
              }
              checked={withOperator && machine.operator_available}
              disabled={!machine.operator_available}
              onChange={setWithOperator}
            />
            <ToggleRow
              label="Delivery and collection"
              description="Two journeys. Turn off for delivery only."
              checked={includeCollection}
              onChange={setIncludeCollection}
            />

            <div className="mt-4 flex items-start gap-2 rounded-2xl bg-mist/60 px-3.5 py-3">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
              <p className="text-[10px] leading-relaxed text-ink/55">
                Delivery is calculated from your site at {location.label}. You can change it on the next step.
              </p>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Delivery location</p>
            <button
              type="button"
              onClick={() => setLocationPickerOpen(true)}
              className="mt-1.5 flex items-center gap-2 rounded-xl bg-mist/60 px-3 py-2 text-left text-[11px] font-medium text-brand hover:bg-mist"
            >
              <MapPin className="h-3.5 w-3.5" /> {location.label}
              <span className="ml-auto text-[10px] underline">Change</span>
            </button>
            <input
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Site address or farm description"
              className="mt-2 h-11 w-full rounded-xl border border-black/10 px-3 text-[12px] text-navy outline-none placeholder:text-ink/35"
            />
            <p className="mt-1 text-[9.5px] text-ink/40">
              Estimated road distance from the depot: {distanceKm} km · {travelMinutes(distanceKm)} min including loading.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Site contact</p>
                <input
                  value={contactName}
                  onChange={(event) => setContactName(event.target.value)}
                  placeholder="Full name"
                  className="mt-1.5 h-11 w-full rounded-xl border border-black/10 px-3 text-[12px] text-navy outline-none placeholder:text-ink/35"
                />
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Phone</p>
                <input
                  value={contactPhone}
                  onChange={(event) => setContactPhone(event.target.value)}
                  placeholder="+27 ..."
                  className="mt-1.5 h-11 w-full rounded-xl border border-black/10 px-3 text-[12px] text-navy outline-none placeholder:text-ink/35"
                />
              </div>
            </div>

            <div className="mt-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Contact email</p>
              <input
                type="email"
                value={contactEmail}
                onChange={(event) => setContactEmail(event.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 h-11 w-full rounded-xl border border-black/10 px-3 text-[12px] text-navy outline-none placeholder:text-ink/35"
              />
            </div>

            <p className="mt-4 text-[10px] font-semibold uppercase tracking-wider text-ink/40">Site access notes</p>
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={3}
              placeholder="Gate access, ground conditions, low-bed access, permits"
              className="mt-1.5 w-full rounded-xl border border-black/10 px-3 py-2.5 text-[12px] text-navy outline-none placeholder:text-ink/35"
            />

            <p className="mt-4 text-[10px] font-semibold uppercase tracking-wider text-ink/40">Project (optional)</p>
            <input value={projectName} onChange={(event) => setProjectName(event.target.value)} placeholder="Project name" className="mt-1.5 h-11 w-full rounded-xl border border-black/10 px-3 text-[12px] text-navy outline-none placeholder:text-ink/35" />
          </>
        )}

        {step === 2 && (
          <>
            <div className="rounded-[22px] border border-black/5 p-4">
              <p className="text-[12px] font-semibold text-navy">Estimated quotation</p>
              <div className="mt-3 space-y-1.5">
                <Row label={`Rental · ${durationDays} day(s) · ${hours} h/day`} value={formatZAR(quote.rental)} />
                <Row label="Delivery" value={formatZAR(quote.delivery)} />
                {includeCollection && <Row label="Collection" value={formatZAR(quote.collection)} />}
                {quote.operator > 0 && <Row label="Operator" value={formatZAR(quote.operator)} />}
                <Row label="Subtotal excl. VAT" value={formatZAR(quote.subtotal)} />
                <Row label="VAT (15%)" value={formatZAR(quote.vat)} />
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-3">
                <p className="text-[12px] font-semibold text-navy">Estimated total</p>
                <p className="text-[16px] font-semibold text-brand">{formatZAR(quote.total)}</p>
              </div>
            </div>

            <div className="mt-3 space-y-2 rounded-[22px] bg-sand px-4 py-3.5">
              <Detail label="Machine" value={machine.name} />
              <Detail label="Supplier" value={machine.supplier_name} />
              <Detail label="Dates" value={`${startDate} – ${endDate}`} />
              <Detail label="Start time" value={time} />
              <Detail label="Rental period" value={`${durationDays} day(s) at ${hours} hours/day`} />
              <Detail label="Site" value={address} />
              <Detail label="Contact" value={`${contactName} · ${contactPhone}`} />
              <Detail label="Distance" value={`${distanceKm} km`} />
            </div>

            <p className="mt-3 rounded-2xl bg-mist/60 px-4 py-3 text-[10px] leading-relaxed text-ink/55">
              This is an estimated booking request. The supplier confirms availability and final transport charges. Payment will be added after the Kimopax merchant gateway is connected; no payment is collected now.
            </p>

            {error && <p className="mt-3 rounded-xl bg-brick/10 px-3 py-2 text-[10.5px] text-brick">{error}</p>}
          </>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-[84px] z-30 mx-auto w-full px-4 md:bottom-4 md:max-w-[1440px] md:px-8">
        <div className="flex items-center gap-2 rounded-[22px] bg-navy px-4 py-3 shadow-float">
          <div className="flex-1">
            <p className="text-[8.5px] uppercase tracking-wider text-white/45">Estimated total</p>
            <p className="text-[13px] font-semibold text-white">{formatZAR(quote.total)}</p>
          </div>
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white"
              aria-label="Previous step"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            disabled={!canContinue || submitting}
            onClick={() => (step === 2 ? submit() : setStep(step + 1))}
            className="rounded-full bg-white px-4 py-2.5 text-[11.5px] font-semibold text-navy disabled:opacity-40"
          >
            {submitting ? "Saving" : step === 2 ? (mode === "quote" ? "Save quote request" : "Save booking request") : "Continue"}
          </button>
        </div>
      </div>
      <LocationPicker
        open={locationPickerOpen}
        onOpenChange={setLocationPickerOpen}
        current={location}
        onSelect={setLocation}
      />
    </div>
  );
}

function toLocalIsoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function ToggleRow({ label, description, checked, onChange, disabled }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="mt-3 flex w-full items-center justify-between gap-3 rounded-2xl border border-black/5 px-4 py-3 text-left disabled:opacity-50"
    >
      <span>
        <span className="block text-[11.5px] font-medium text-navy">{label}</span>
        <span className="block text-[9.5px] text-ink/45">{description}</span>
      </span>
      <span
        className={`flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors ${
          checked ? "bg-brand" : "bg-ink/15"
        }`}
      >
        <span
          className={`h-5 w-5 rounded-full bg-white transition-transform ${checked ? "translate-x-4" : "translate-x-0"}`}
        />
      </span>
    </button>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <p className="text-[10.5px] text-ink/50">{label}</p>
      <p className="text-[10.5px] font-medium text-navy">{value}</p>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <p className="text-[10px] text-ink/45">{label}</p>
      <p className="max-w-[65%] text-right text-[10.5px] font-medium text-navy">{value}</p>
    </div>
  );
}