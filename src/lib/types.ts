import type {BookingStatus, Category } from "./constants";

export type Service = {
  id: number;
  name: string;
  description: string;
  category: Category;
  durationMin: number;
  price: number;
  isActive: boolean;
};

export type Stylist = {
  id: number;
  name: string;
  title: string;
  bio: string;
  imageUrl: string | null;
  isActive: boolean;
};

export type Booking = {
  id: number;
  status: BookingStatus;
  startTime: string;
  endTime: string;
  price: number;
  notes: string | null;
  createdAt: string;
  service: { id: number; name: string; category: Category; durationMin: number };
  stylist: { id: number; name: string; title: string };
  customer: { id: number; name: string; email: string; phone: string | null };
};

export type ContactMessage = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};
