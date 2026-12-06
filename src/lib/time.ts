import { CLOSE_HOUR, CLOSED_DAYS, OPEN_HOUR, SLOT_STEP_MIN, TIMEZONE, TZ_OFFSET } from "./constants";

// "2026-12-10" + "14:30" (Sri Lanka time) //
export function toInstant(date: string, time: string) {
  return new Date(`${date}T${time}:00${TZ_OFFSET}`);
}

//Today's date in Sri Lanka as "YYYY-MM-DD"//
export function todayInSL() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE }).format(new Date());
}


export function dayOfWeek(date: string) {
  return new Date(`${date}T12:00:00${TZ_OFFSET}`).getUTCDay();
}

export function isClosedDay(date: string) {
  return CLOSED_DAYS.includes(dayOfWeek(date));
}

// All slot start times ("09:00", "09:30" etc)  //
export function daySlots(durationMin: number) {
  const slots: string[] = [];
  for (let m = OPEN_HOUR * 60; m + durationMin <= CLOSE_HOUR * 60; m += SLOT_STEP_MIN) {
    slots.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  }
  return slots;
}

export function formatDateTime(value: string | Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(value));
}

export function formatDate(value: string | Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export function formatTime(value: string | Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(value));
}

/** "14:30" -> "2:30 PM" */
export function labelForSlot(slot: string) {
  const [h, m] = slot.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function formatPrice(value: number) {
  return `Rs. ${Number(value).toLocaleString("en-LK", { maximumFractionDigits: 0 })}`;
}
