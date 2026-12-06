import {Droplets, Flower2, Hand, Paintbrush, Scissors, type LucideIcon } from "lucide-react";
import type {Category } from "@/lib/constants";

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  HAIR: Scissors,
  MAKEUP: Paintbrush,
  NAILS: Hand,
  SKINCARE: Droplets,
  FACIAL: Flower2,
};

export const CATEGORY_BLURBS: Record<Category, string> = {
  HAIR: "Signature cuts, gorgeous colour and smoothing treatments.",
  MAKEUP: "Bridal, party and natural looks by expert artists.",
  NAILS: "Relaxing manicures, pedicures and custom nail art.",
  SKINCARE: "Treatments that bring your skin back to its healthiest.",
  FACIAL: "Glow-boosting facials with premium products.",
};
