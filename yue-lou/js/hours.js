// =========================================================
// The restaurant's clock: Paris time and pickup times that
// follow the opening hours in data.js.
// =========================================================

import { HOURS } from "./data.js";

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function parisNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Paris", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const get = (type) => parts.find((p) => p.type === type).value;
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day, hour: Number(get("hour")) + Number(get("minute")) / 60 };
}

const PREP = 30;   // minutes from order to a timed pickup; also the last order before closing
const STEP = 15;   // minutes between pickup times
const SLOTS = 8;   // two hours of choice
const clock = (min) => `${String(Math.floor(min / 60) % 24).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/** Pickup times for a moment in Paris: { asap, slots: [{ label, ready }] }.
    While the kitchen takes orders: "asap" and the times left until closing.
    Otherwise: the first times of the next opening, with the day in the label. */
export function pickupTimes({ day, hour } = parisNow()) {
  const now = Math.round(hour * 60);
  // i = -1 is yesterday's service, which may run past midnight
  for (let i = -1; i <= 7; i++) {
    const hours = HOURS[(day + i + 7) % 7];
    if (hours.open === null) continue;
    // minutes counted from today's midnight
    const open = (hours.open + i * 24) * 60, close = (hours.close + i * 24) * 60;
    if (now > close - PREP) continue;
    const asap = now >= open;
    const first = Math.ceil((Math.max(now, open) + PREP) / STEP) * STEP;
    const name = DAY_NAMES[(day + i + 7) % 7];
    const [when, ready] = asap ? ["", "at "] : i === 0 ? ["Today ", "today at "] : i === 1 ? ["Tomorrow ", "tomorrow at "] : [`${name} `, `on ${name} at `];
    const slots = [];
    for (let t = first; t <= close && slots.length < SLOTS; t += STEP) {
      const time = clock(((t % 1440) + 1440) % 1440);
      slots.push({ label: when + time, ready: ready + time });
    }
    return { asap, slots };
  }
  return { asap: false, slots: [] };
}
