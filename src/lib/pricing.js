export const VAT_RATE = 0.15;

const round = (value) => Math.round(Number(value) || 0);

// Single pricing engine used by the live calculator and by the booking endpoint,
// so a customer always sees the same number the server charges.
export function buildQuote({
  machine,
  hours = 8,
  distanceKm = 0,
  withOperator = false,
  includeCollection = true,
  vatIncluded = true,
}) {
  const minimum = Number(machine?.min_hours) || 1;
  const billableHours = Math.max(Number(hours) || 0, minimum);
  const hourlyRate = Number(machine?.hourly_rate) || 0;
  const rental = round(hourlyRate * billableHours);

  const operatorRate = Number(machine?.operator_rate) || 0;
  const operator = withOperator && machine?.operator_available ? round(operatorRate * billableHours) : 0;

  const perJourney = round(
    (Number(machine?.delivery_base_fee) || 0) + distanceKm * (Number(machine?.transport_rate_per_km) || 0)
  );
  const delivery = perJourney;
  const collection = includeCollection ? perJourney : 0;

  const subtotal = rental + delivery + collection + operator;
  const vat = vatIncluded ? round(subtotal * VAT_RATE) : 0;

  return {
    billableHours,
    hourlyRate,
    rental,
    delivery,
    collection,
    operator,
    subtotal,
    vat,
    total: subtotal + vat,
  };
}