import { MapContainer, TileLayer, CircleMarker, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function SupplierMap({ center, markers = [], height = 320, zoom = 9 }) {
  return (
    <div className="overflow-hidden rounded-[24px]" style={{ height }}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={zoom}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <CircleMarker
          center={[center.lat, center.lng]}
          radius={9}
          pathOptions={{ color: "#071D30", fillColor: "#071D30", fillOpacity: 1, weight: 3 }}
        >
          <Tooltip direction="top" offset={[0, -8]}>
            Project site
          </Tooltip>
        </CircleMarker>
        {markers.map((marker) => (
          <CircleMarker
            key={marker.id || `${marker.lat}-${marker.lng}`}
            center={[marker.lat, marker.lng]}
            radius={7}
            pathOptions={{ color: "#249BC5", fillColor: "#249BC5", fillOpacity: 0.9, weight: 2 }}
          >
            <Tooltip direction="top" offset={[0, -6]}>
              {marker.label}
            </Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}