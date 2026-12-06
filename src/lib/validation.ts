import {z } from "zod";
import { BOOKING_STATUSES, CATEGORIES } from "./constants";

const phone = z
  .string( )
  .trim()
  .regex(/^\+?[0-9 ]{9,15}$/, "Enter a valid phone number")
  .optional( )
  .or(z.literal("").transform(() => undefined));

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Za-z]/, "Password must contain a letter")
    .regex(/[0-9]/, "Password must contain a number"),
});

export const loginSchema = z.object({
  email: z.string(  ).trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const serviceSchema = z.object({
  name: z.string().trim( ).min(2).max(100),
  description: z.string(  ).trim().max( 500 ).default(""),
  category: z.enum(CATEGORIES),
  durationMin: z.coerce.number().int( ).min(15, "Minimum 15 minutes").max(480, "Maximum 8 hours"),
  price: z.coerce.number( ).min(0, "Price cannot be negative").max(1_000_000),
  isActive: z.boolean().default(true),
});

export const stylistSchema = z.object({
  name: z.string( ).trim().min(2).max(100 ),
  title: z.string().trim( ).min(2).max( 100),
  bio: z.string( ).trim().max(500 ).default(""),
  imageUrl: z
    .string( )
    .trim()
    .url("Enter a valid image URL")
    .optional( )
    .nullable( )
    .or(z.literal("").transform(() => null)),
  isActive: z.boolean().default(true),
});

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD");
const timeString = z.string( ).regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be HH:mm");

export const createBookingSchema = z.object({
  serviceId: z.coerce.number().int().positive(),
  stylistId: z.coerce.number( ).int().positive(  ),
  date: dateString,
  time: timeString,
  notes: z.string().trim().max(300 ).optional( ),
});

export const updateBookingSchema = z
  .object({
    status: z.enum(BOOKING_STATUSES).optional( ),
    date: dateString.optional( ),
    time: timeString.optional(),
    stylistId: z.coerce.number().int(  ).positive().optional(),
    notes: z.string( ).trim().max( 300).optional(  ),
  })
  .refine((v) => Object.keys(v).length > 0, "Nothing to update")
  .refine((v) => !!v.date === !!v.time, "Provide both date and time to reschedule");

export const availabilitySchema = z.object({
  serviceId: z.coerce.number().int().positive( ),
  stylistId: z.coerce.number(  ).int().positive(),
  date: dateString,
  excludeBookingId: z.coerce.number().int().positive().optional(),
});

export const contactSchema = z.object({
  name: z.string(  ).trim().min(2).max(100 ),
  email: z.string().trim(  ).toLowerCase().email("Enter a valid email"),
  phone,
  subject: z.string().trim().min(2).max( 150),
  message: z.string().trim(  ).min(10, "Message must be at least 10 characters").max(2000),
});
