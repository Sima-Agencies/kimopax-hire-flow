const PROFILE_KEY = "kimopax:local-profile";
const BOOKINGS_KEY = "kimopax:local-bookings";

export function readLocalProfile() {
  if (typeof window === "undefined") return null;
  try {
    const profile = JSON.parse(window.localStorage.getItem(PROFILE_KEY) || "null");
    return profile && profile.email ? profile : null;
  } catch {
    return null;
  }
}

export function saveLocalProfile(profile) {
  const saved = {
    full_name: String(profile.full_name || "").trim(),
    email: String(profile.email || "").trim().toLowerCase(),
    phone: String(profile.phone || "").trim(),
    saved_at: new Date().toISOString(),
  };
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(saved));
  return saved;
}

export function readLocalBookings() {
  if (typeof window === "undefined") return [];
  try {
    const bookings = JSON.parse(window.localStorage.getItem(BOOKINGS_KEY) || "[]");
    return Array.isArray(bookings) ? bookings : [];
  } catch {
    return [];
  }
}

export function saveLocalBooking(booking) {
  const bookings = readLocalBookings();
  const next = [booking, ...bookings.filter((item) => item.id !== booking.id)].slice(0, 50);
  window.localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
  return booking;
}
