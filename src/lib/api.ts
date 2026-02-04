// ==============================
// Location API - IP-based fallback
// ==============================
export async function getLocationByIP(): Promise<{
  latitude: number;
  longitude: number;
  city: string;
  country: string;
}> {
  try {
    const response = await fetch("https://ipapi.co/json/");
    if (!response.ok) throw new Error("Failed to fetch location");
    const data = await response.json();
    return {
      latitude: data.latitude,
      longitude: data.longitude,
      city: data.city || "Unknown",
      country: data.country_name || "Unknown",
    };
  } catch (error) {
    console.error("IP location error:", error);
    return {
      latitude: 23.8103,
      longitude: 90.4125,
      city: "ঢাকা",
      country: "বাংলাদেশ",
    };
  }
}

// ==============================
// Reverse geocoding (OpenStreetMap)
// ==============================
export async function getCityFromCoords(
  lat: number,
  lon: number,
): Promise<string> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
    );
    if (!response.ok) throw new Error("Geocoding failed");
    const data = await response.json();
    return (
      data.address?.city ||
      data.address?.town ||
      data.address?.village ||
      "Unknown"
    );
  } catch (error) {
    console.error("Geocoding error:", error);
    return "Unknown";
  }
}

// ==============================
// Prayer Times API (Aladhan)
// ==============================
export interface PrayerTime {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  Imsak: string;
}

export interface DayPrayerData {
  date: {
    readable: string;
    gregorian: {
      date: string;
      day: string;
      weekday: { en: string };
      month: { number: number; en: string };
      year: string;
    };
    hijri: {
      date: string;
      day: string;
      month: { number: number; en: string; ar: string };
      year: string;
    };
  };
  timings: PrayerTime;
}

export async function getPrayerTimesForMonth(
  latitude: number,
  longitude: number,
  month: number,
  year: number,
): Promise<DayPrayerData[]> {
  try {
    const response = await fetch(
      `https://api.aladhan.com/v1/calendar/${year}/${month}?latitude=${latitude}&longitude=${longitude}&method=1`,
    );
    if (!response.ok) throw new Error("Failed to fetch prayer times");
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error("Prayer times error:", error);
    return [];
  }
}

export async function getTodayPrayerTimes(
  latitude: number,
  longitude: number,
): Promise<DayPrayerData | null> {
  try {
    const response = await fetch(
      `https://api.aladhan.com/v1/timings?latitude=${latitude}&longitude=${longitude}&method=1`,
    );
    if (!response.ok) throw new Error("Failed to fetch today prayer times");
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error("Today prayer times error:", error);
    return null;
  }
}

// ==============================
// Weather API (Open-Meteo - FREE)
// ==============================
export interface WeatherData {
  temp: number;
  description: string;
  icon: string;
}

export async function getWeather(
  latitude: number,
  longitude: number,
): Promise<WeatherData | null> {
  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`,
    );

    if (!response.ok) throw new Error("Failed to fetch weather");

    const data = await response.json();
    const current = data.current_weather;

    if (!current) return null;

    return {
      temp: Math.round(current.temperature),
      description: weatherCodeToText(current.weathercode),
      icon: weatherCodeToIcon(current.weathercode),
    };
  } catch (error) {
    console.error("Weather error:", error);
    return null;
  }
}

// ==============================
// Weather helpers
// ==============================
function weatherCodeToText(code: number): string {
  const map: Record<number, string> = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Fog",
    51: "Light drizzle",
    61: "Rain",
    71: "Snow",
    80: "Rain showers",
    95: "Thunderstorm",
  };
  return map[code] || "Unknown";
}

function weatherCodeToIcon(code: number): string {
  if ([0, 1].includes(code)) return "01d";
  if (code === 2) return "02d";
  if (code === 3) return "04d";
  if ([61, 80].includes(code)) return "10d";
  if (code === 95) return "11d";
  return "01d";
}

// ==============================
// Bangla helpers
// ==============================
export const banglaDays: Record<string, string> = {
  Sunday: "রবিবার",
  Monday: "সোমবার",
  Tuesday: "মঙ্গলবার",
  Wednesday: "বুধবার",
  Thursday: "বৃহস্পতিবার",
  Friday: "শুক্রবার",
  Saturday: "শনিবার",
};

export function toBanglaNumber(num: number | string): string {
  const banglaDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num)
    .split("")
    .map((d) => (/\d/.test(d) ? banglaDigits[Number(d)] : d))
    .join("");
}

export function formatTime(time: string): string {
  if (!time) return "";
  const [hours, minutes] = time.split(":");
  const h = parseInt(hours);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
}
