const EARTH_RADIUS_KM = 6371;
const ROAD_FACTOR = 1.32;
const AVERAGE_SPEED_KMH = 45;
const PREP_MINUTES = 30;

const toRad = (value) => (value * Math.PI) / 180;

export function haversineKm(a, b) {
  if (!a || !b) return 0;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

// Road distance is estimated from the great-circle distance with a routing factor.
// It is a provisional estimate until a routing provider is connected.
export function roadDistanceKm(from, to) {
  return Math.round(haversineKm(from, to) * ROAD_FACTOR * 10) / 10;
}

// Travel time plus loading and dispatch preparation for heavy equipment.
export function travelMinutes(distanceKm) {
  return Math.round((distanceKm / AVERAGE_SPEED_KMH) * 60) + PREP_MINUTES;
}

export function deliveryFee(machine, distanceKm) {
  const base = Number(machine?.delivery_base_fee) || 0;
  const rate = Number(machine?.transport_rate_per_km) || 0;
  return Math.round(base + distanceKm * rate);
}

export function withDistance(machine, location) {
  const distance_km = roadDistanceKm(location, { lat: machine.lat, lng: machine.lng });
  return {
    ...machine,
    distance_km,
    eta_minutes: travelMinutes(distance_km),
    delivery_fee: deliveryFee(machine, distance_km),
  };
}

export function rankOptions(options, hours) {
  const scored = options.map((option) => {
    const rental = (Number(option.hourly_rate) || 0) * hours;
    return { ...option, estimated_total: Math.round(rental + option.delivery_fee) };
  });

  if (!scored.length) return [];

  const closest = Math.min(...scored.map((o) => o.distance_km));
  const cheapest = Math.min(...scored.map((o) => o.estimated_total));
  const fastest = Math.min(...scored.map((o) => o.eta_minutes));

  return scored
    .map((option) => {
      const badges = [];
      if (option.distance_km === closest) badges.push("Closest");
      if (option.estimated_total === cheapest) badges.push("Lowest cost");
      if (option.eta_minutes === fastest) badges.push("Fastest available");
      return { ...option, badges };
    })
    .sort((a, b) => a.estimated_total - b.estimated_total);
}

export function matchesQuery(machine, query) {
  const term = (query || "").trim().toLowerCase();
  if (!term) return true;
  return [machine.name, machine.category, machine.manufacturer, machine.model, machine.supplier_name, machine.province]
    .filter(Boolean)
    .some((value) => String(value).toLowerCase().includes(term));
}