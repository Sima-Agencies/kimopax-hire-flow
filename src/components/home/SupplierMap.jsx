import { useEffect, useMemo } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, ZoomControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { haversineKm } from "@/lib/geo";

const CUSTOMER = "#249bc5";
const SUPPLIER = "#31965a";
const isCoordinate = (value) => Number.isFinite(Number(value));

export default function SupplierMap({ location, suppliers, machinery }) {
  const points = useMemo(() => {
    const inventory = new Map();
    (machinery || []).forEach((machine) => {
      if (!machine.supplier_id) return;
      inventory.set(machine.supplier_id, (inventory.get(machine.supplier_id) || 0) + 1);
    });
    const deduped = new Map();
    (suppliers || []).forEach((supplier) => {
      if (!isCoordinate(supplier.lat) || !isCoordinate(supplier.lng)) return;
      const key = supplier.id || `${supplier.lat},${supplier.lng}`;
      if (!deduped.has(key)) deduped.set(key, { ...supplier, machine_count: inventory.get(supplier.id) || 0 });
    });
    return [...deduped.values()]
      .map((supplier) => ({ ...supplier, distance_km: haversineKm(location, { lat: Number(supplier.lat), lng: Number(supplier.lng) }) }))
      .filter((supplier) => supplier.distance_km <= 200)
      .sort((a, b) => a.distance_km - b.distance_km);
  }, [suppliers, machinery, location]);

  const center = useMemo(() => [Number(location.lat), Number(location.lng)], [location.lat, location.lng]);

  useEffect(() => {
    const timer = window.setTimeout(() => window.dispatchEvent(new Event("resize")), 100);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section aria-labelledby="supplier-map-title" className="mt-5 overflow-hidden rounded-[24px] border border-black/5 bg-white shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pb-3 pt-5 md:px-6">
        <div>
          <h2 id="supplier-map-title" className="text-[14px] font-semibold text-navy">Suppliers near you</h2>
          <p className="mt-1 text-[11px] text-ink/50">Within 200 km of {location.label}</p>
        </div>
        <span className="rounded-full bg-mist px-3 py-1.5 text-[10px] font-medium text-navy">
          {points.length} {points.length === 1 ? "depot" : "depots"}
        </span>
      </div>
      <div className="relative h-[260px] w-full md:h-[340px]">
        <MapContainer center={center} zoom={points.length ? 8 : 11} scrollWheelZoom={false} zoomControl={false} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ZoomControl position="bottomright" />
          <CircleMarker center={center} radius={9} pathOptions={{ color: CUSTOMER, fillColor: CUSTOMER, fillOpacity: 1, weight: 3 }}>
            <Popup><strong>Your selected location</strong><br />{location.label}</Popup>
          </CircleMarker>
          {points.map((supplier) => (
            <CircleMarker key={supplier.id || `${supplier.lat}-${supplier.lng}`} center={[Number(supplier.lat), Number(supplier.lng)]} radius={7} pathOptions={{ color: SUPPLIER, fillColor: SUPPLIER, fillOpacity: 0.9, weight: 2 }}>
              <Popup>
                <strong>{supplier.name}</strong><br />
                {supplier.city ? `${supplier.city}, ` : ""}{supplier.province}<br />
                {supplier.distance_km.toFixed(1)} km away<br />
                {supplier.machine_count} listed {supplier.machine_count === 1 ? "machine" : "machines"}
                {supplier.is_demo && <><br /><span>Illustrative demo supplier</span></>}
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3 text-[10px] text-ink/55 md:px-6">
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-brand" />Your selected location</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-grass" />Supplier depot</span>
        <span>Map pins use supplier depot coordinates; driving distances require a routing provider.</span>
      </div>
    </section>
  );
}