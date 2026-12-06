import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { buildQuote } from "@/lib/pricing";
import { roadDistanceKm } from "@/lib/geo";

const bookingInput = z.object({
  machineryId: z.string().min(1),
  startDate: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/),
  endDate: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/),
  startTime: z.string().max(10).optional(),
  hoursPerDay: z.number().min(1).max(24),
  withOperator: z.boolean().optional(),
  includeCollection: z.boolean().optional(),
  deliveryAddress: z.string().min(3).max(300),
  deliveryLat: z.number().min(-90).max(90),
  deliveryLng: z.number().min(-180).max(180),
  contactName: z.string().min(2).max(80),
  contactPhone: z.string().min(5).max(30),
  siteNotes: z.string().max(600).optional(),
  projectId: z.string().max(80).optional(),
  projectName: z.string().max(120).optional(),
});

// Reserves a machine for a date range, recomputes the price from the stored listing
// and refuses any overlapping live booking.
export const createBooking = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(bookingInput)
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const admin = base44.asServiceRole;

    const machine = await admin.entities.Machinery.get(data.machineryId).catch(() => null);
    if (!machine) throw new Error("This machine is no longer listed.");
    if (machine.status === "maintenance") {
      throw new Error("This machine is in maintenance and cannot be booked right now.");
    }

    const startMs = Date.parse(`${data.startDate}T00:00:00Z`);
    const endMs = Date.parse(`${data.endDate}T00:00:00Z`);
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs < startMs) {
      throw new Error("Choose a valid rental date range.");
    }
    const days = Math.floor((endMs - startMs) / 86400000) + 1;
    if (days > 365) throw new Error("A rental cannot exceed 365 days.");
    const totalHours = data.hoursPerDay * days;

    const distanceKm = roadDistanceKm(
      { lat: data.deliveryLat, lng: data.deliveryLng },
      { lat: machine.lat, lng: machine.lng }
    );

    const quote = buildQuote({
      machine,
      hours: totalHours,
      distanceKm,
      withOperator: Boolean(data.withOperator),
      includeCollection: data.includeCollection !== false,
    });

    const existing = await admin.entities.Booking.filter({ machinery_id: machine.id });
    const overlaps = (existing || []).some((item) => {
      if (item.status === "cancelled") return false;
      const existingStart = item.start_date;
      const existingEnd = item.end_date || item.start_date;
      return existingStart && data.startDate <= existingEnd && data.endDate >= existingStart;
    });
    if (overlaps) {
      throw new Error("That machine is already reserved for part of those dates. Choose another range or supplier.");
    }

    const reference = `KX-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

    const booking = await base44.entities.Booking.create({
      reference,
      machinery_id: machine.id,
      machinery_name: machine.name,
      machinery_image: machine.image_url,
      supplier_id: machine.supplier_id,
      supplier_name: machine.supplier_name,
      user_email: context.user.email,
      user_name: context.user.full_name || context.user.email,
      project_id: data.projectId || "",
      project_name: data.projectName || "",
      delivery_address: data.deliveryAddress,
      delivery_lat: data.deliveryLat,
      delivery_lng: data.deliveryLng,
      start_date: data.startDate,
      end_date: data.endDate,
      start_time: data.startTime || "07:00",
      hours: quote.billableHours,
      days,
      distance_km: distanceKm,
      hourly_rate: quote.hourlyRate,
      rental_subtotal: quote.rental,
      delivery_cost: quote.delivery,
      collection_cost: quote.collection,
      operator_cost: quote.operator,
      subtotal_excl_vat: quote.subtotal,
      vat_amount: quote.vat,
      total: quote.total,
      with_operator: Boolean(data.withOperator),
      include_collection: data.includeCollection !== false,
      contact_name: data.contactName,
      contact_phone: data.contactPhone,
      site_notes: data.siteNotes || "",
      status: "pending",
      is_demo: false,
    });

    return { booking };
  });

const assistantInput = z.object({
  message: z.string().min(2).max(600),
});

const assistantSchema = {
  type: "object",
  properties: {
    reply: { type: "string" },
    recommendations: {
      type: "array",
      items: {
        type: "object",
        properties: {
          machinery_id: { type: "string" },
          name: { type: "string" },
          reason: { type: "string" },
        },
        required: ["machinery_id", "name", "reason"],
      },
    },
  },
  required: ["reply", "recommendations"],
};

export const askAssistant = createServerFn({ method: "POST" })
  .validator(assistantInput)
  .handler(async ({ data, context }) => {
    const admin = context.getBase44().asServiceRole;
    const catalogue = await admin.entities.Machinery.list();
    const listings = (catalogue || [])
      .slice(0, 40)
      .map(
        (m) =>
          `- id=${m.id} | ${m.name} | ${m.category} | R${m.hourly_rate}/hour | supplier ${m.supplier_name} (${m.province})`
      )
      .join("\n");

    const result = await admin.integrations.Core.InvokeLLM({
      prompt: `You are the Kimopax project assistant. Kimopax is a South African earth sciences, water, environmental, geotechnical and civil engineering company that also runs a machinery hire marketplace.

Answer the customer's question in 2-4 short sentences, in a practical South African site context, using Rand (ZAR) and metric units. Ask at most one clarifying question if something essential is missing (location, excavation size, ground conditions, duration, site access).

When machinery from the catalogue below clearly fits, recommend up to 3 listings by their exact id, with a one-sentence reason each. Never invent machinery, prices or ids that are not in the catalogue.

Always treat your guidance as preliminary: mention that a qualified assessment or supplier confirmation is needed before work starts.

Catalogue:
${listings}

Customer message: ${data.message}`,
      response_json_schema: assistantSchema,
    });

    const payload = typeof result === "string" ? JSON.parse(result) : result;
    const recommendations = (payload?.recommendations || []).filter((item) =>
      (catalogue || []).some((m) => m.id === item.machinery_id)
    );

    return {
      reply: payload?.reply || "I could not work that out. Try describing the site, the work and your location.",
      recommendations,
    };
  });

// Public availability for one machine: only the dates already taken, never who booked them.
export const getMachineAvailability = createServerFn({ method: "GET" })
  .validator(z.object({ machineryId: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const admin = context.getBase44().asServiceRole;
    const bookings = await admin.entities.Booking.filter({ machinery_id: data.machineryId });
    const busyDates = [
      ...new Set(
        (bookings || [])
          .filter((booking) => booking.status !== "cancelled" && booking.start_date)
          .flatMap((booking) => {
            const start = new Date(`${booking.start_date}T00:00:00Z`);
            const end = new Date(`${booking.end_date || booking.start_date}T00:00:00Z`);
            const dates = [];
            for (const day = new Date(start); day <= end && dates.length < 365; day.setUTCDate(day.getUTCDate() + 1)) {
              dates.push(day.toISOString().slice(0, 10));
            }
            return dates;
          })
      ),
    ];
    return { busyDates };
  });