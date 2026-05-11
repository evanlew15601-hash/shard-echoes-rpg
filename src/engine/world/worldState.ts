// World ambience model: time-of-day, weather, and a 0–100 narrative tension gauge.
// Travel through the world map advances time and shifts these values.

export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';
export type Weather = 'clear' | 'overcast' | 'rain' | 'storm' | 'mist';

export interface WorldState {
  /** In-world day counter, starts at 1. */
  day: number;
  /** Minutes since midnight, 0–1439. */
  clockMinutes: number;
  weather: Weather;
  /** Narrative tension gauge, 0 (calm) – 100 (peak). */
  tension: number;
}

export const initialWorldState: WorldState = {
  day: 1,
  clockMinutes: 8 * 60, // 08:00
  weather: 'clear',
  tension: 10,
};

export function timeOfDay(clockMinutes: number): TimeOfDay {
  const m = ((clockMinutes % 1440) + 1440) % 1440;
  if (m >= 5 * 60 && m < 8 * 60) return 'dawn';
  if (m >= 8 * 60 && m < 17 * 60) return 'day';
  if (m >= 17 * 60 && m < 20 * 60) return 'dusk';
  return 'night';
}

export function formatClock(clockMinutes: number): string {
  const m = ((clockMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${h.toString().padStart(2, '0')}:${mm.toString().padStart(2, '0')}`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function advanceTime(
  world: WorldState,
  minutes: number,
): { day: number; clockMinutes: number } {
  const total = world.clockMinutes + Math.max(0, Math.floor(minutes));
  const dayDelta = Math.floor(total / 1440);
  return {
    day: world.day + dayDelta,
    clockMinutes: total % 1440,
  };
}

/** Travel-time profile attached to a destination on the world map. */
export interface TravelProfile {
  /** In-world minutes the journey consumes. */
  travelMinutes: number;
  /** HP cost from fatigue applied on arrival (positive number). */
  fatigue: number;
  /** Weather options biased for the destination — first entry wins by default. */
  weatherBias: Weather[];
  /** Tension delta applied on arrival (can be negative for safe hubs). */
  tensionDelta: number;
  /** One-line in-world description of the route. */
  routeDescription: string;
}

export const defaultTravelProfile: TravelProfile = {
  travelMinutes: 60,
  fatigue: 2,
  weatherBias: ['clear'],
  tensionDelta: 0,
  routeDescription: 'A short trek along familiar paths.',
};

export function describeTimeOfDay(t: TimeOfDay): string {
  switch (t) {
    case 'dawn':
      return 'Dawn';
    case 'day':
      return 'Daylight';
    case 'dusk':
      return 'Dusk';
    case 'night':
      return 'Night';
  }
}

export function describeWeather(w: Weather): string {
  switch (w) {
    case 'clear':
      return 'Clear skies';
    case 'overcast':
      return 'Overcast';
    case 'rain':
      return 'Light rain';
    case 'storm':
      return 'Storm';
    case 'mist':
      return 'Drifting mist';
  }
}
