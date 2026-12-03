import { useEffect, useState } from "react";

const STORAGE_KEY = "kimopax:delivery-location";
const EVENT = "kimopax:location-changed";

export const DEFAULT_LOCATION = {
  label: "Midrand, Gauteng",
  province: "Gauteng",
  lat: -25.9992,
  lng: 28.1263,
};

export const LOCATION_PRESETS = [
  { label: "Midrand, Gauteng", province: "Gauteng", lat: -25.9992, lng: 28.1263 },
  { label: "Polokwane, Limpopo", province: "Limpopo", lat: -23.9045, lng: 29.4689 },
  { label: "Mbombela, Mpumalanga", province: "Mpumalanga", lat: -25.4753, lng: 30.9694 },
  { label: "Rustenburg, North West", province: "North West", lat: -25.6672, lng: 27.2424 },
  { label: "Bloemfontein, Free State", province: "Free State", lat: -29.0852, lng: 26.1596 },
  { label: "Durban, KwaZulu-Natal", province: "KwaZulu-Natal", lat: -29.8587, lng: 31.0218 },
  { label: "Gqeberha, Eastern Cape", province: "Eastern Cape", lat: -33.9608, lng: 25.6022 },
  { label: "Cape Town, Western Cape", province: "Western Cape", lat: -33.9249, lng: 18.4241 },
  { label: "Kimberley, Northern Cape", province: "Northern Cape", lat: -28.7282, lng: 24.7499 },
];

function readStored() {
  if (typeof window === "undefined") return DEFAULT_LOCATION;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LOCATION;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.lat === "number" && typeof parsed.lng === "number") return parsed;
  } catch {
    // fall through to the default site location
  }
  return DEFAULT_LOCATION;
}

export function useSiteLocation() {
  const [location, setLocation] = useState(DEFAULT_LOCATION);

  useEffect(() => {
    setLocation(readStored());
    const sync = () => setLocation(readStored());
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);

  const updateLocation = (next) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // storage can be unavailable; the in-memory value still applies
    }
    setLocation(next);
    window.dispatchEvent(new Event(EVENT));
  };

  return { location, setLocation: updateLocation };
}