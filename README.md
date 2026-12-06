# Salon Era – Appointment Booking System

ICT 2233 Web Application Development – individual project.

A full stack web app where customers browse salon services, pick a stylist and book a free time slot, and salon admins manage bookings, services, stylists and messages.

**Live URL:** [`https://salon-booking-system-sabq.netlify.app`]

## Main features

1. **Authentication & roles** – register, login, logout, customer/admin roles, protected pages 
2. **Appointment booking** – 4-step booking wizard (service → stylist → date & time → confirm) with live availability, My Bookings (upcoming/past), reschedule and cancel. 
(Double bookings are blocked by the API and by a PostgreSQL exclusion constraint.)
3. **Salon management (admin)** – dashboard stats, confirm/complete/cancel bookings, create/edit/delete services and stylists, read Contact Us messages.

## Tech stack


Front end - Next.js 15 (App Router), React 19, Tailwind CSS 4 
Back end - Next.js Route Handlers (`src/app/api`), Zod validation 
Database - PostgreSQL (Supabase) via `pg` 
Hosting - Vercel 



Demo accounts: `customer@salon.lk / Customer@123`, `admin@salon.lk / Admin@123`



## API

| Method | Route | Access |

 POST - `/api/auth/register` - public |
 POST - `/api/auth/login` - public |
 POST - `/api/auth/logout` - public |
 GET - `/api/auth/me` - user |
 GET, POST - `/api/services` - GET public, POST admin 
 GET, PUT, DELETE - `/api/services/:id` - GET public, others admin 
 GET, POST - `/api/stylists` - GET public, POST admin 
 GET, PUT, DELETE - `/api/stylists/:id` - GET public, others admin 
 GET - `/api/bookings/availability` - public -
 GET, POST - `/api/bookings` - user (admin sees all) 
 GET, PATCH - `/api/bookings/:id` - owner or admin -
 GET, POST - `/api/messages` - GET admin, POST public 
 PATCH, DELETE - `/api/messages/:id` - admin -
 GET - `/api/admin/stats` - admin 

Errors are returned as `{ "error": "message", "details"?: [...] }` with status 400, 401, 403, 404, 409 or 500.

