import { useEffect, useMemo } from "react";
import { divIcon } from "leaflet";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

interface VehicleMapProps {
  latitude: number;
  longitude: number;
  bearing: number | null;
  label: string;
}

const ZOOM = 16;

/** Ikuti posisi baru saat data di-refresh tanpa me-remount peta. */
function FollowPosition({ latitude, longitude }: { latitude: number; longitude: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([latitude, longitude], map.getZoom(), { animate: true });
  }, [map, latitude, longitude]);
  return null;
}

/**
 * Peta posisi kendaraan (react-leaflet + tile OpenStreetMap). Modul ini di-`lazy` dari popup,
 * jadi Leaflet (JS + CSS) tidak masuk bundle awal. Marker berupa DivIcon (tanpa file gambar)
 * berbentuk panah yang diputar sesuai `bearing`.
 */
export default function VehicleMap({ latitude, longitude, bearing, label }: VehicleMapProps) {
  const icon = useMemo(
    () =>
      divIcon({
        className: "",
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        html: `<div class="vehicle-marker" style="--bearing:${bearing ?? 0}deg" role="img" aria-label="Kendaraan ${label}">
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 3 19 20 12 16 5 20Z" fill="currentColor"/></svg>
        </div>`,
      }),
    [bearing, label],
  );

  return (
    <MapContainer
      center={[latitude, longitude]}
      zoom={ZOOM}
      scrollWheelZoom={false}
      className="size-full"
      aria-label={`Peta posisi kendaraan ${label}`}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[latitude, longitude]} icon={icon} keyboard={false} />
      <FollowPosition latitude={latitude} longitude={longitude} />
    </MapContainer>
  );
}
