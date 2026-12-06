// Shared values used by both the API and the UI

export const CATEGORIES = ["HAIR", "MAKEUP", "NAILS", "SKINCARE", "FACIAL"] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  HAIR: "Hair",
  MAKEUP: "Makeup",
  NAILS: "Manicure & Pedicure",
  SKINCARE: "Skin Care",
  FACIAL: "Facial",
};

export const BOOKING_STATUSES = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

// Salon opening hours (In Sri Lanka time) 0 = Sunday
export const TIMEZONE = "Asia/Colombo";
export const TZ_OFFSET = "+05:30";
export const OPEN_HOUR = 9;
export const CLOSE_HOUR = 18;
export const CLOSED_DAYS = [0]; // closed on Sundays
export const SLOT_STEP_MIN = 30;
export const MAX_DAYS_AHEAD = 60;

export const SALON = {
  name: "Salon Era",
  phone: "+94 70 171 2896",
  email: "hello@salonera.lk",
  address: "No. 42, Ward Place, Colombo 07",
  hours: "Mon – Sat · 9.00 AM – 6.00 PM",
};
