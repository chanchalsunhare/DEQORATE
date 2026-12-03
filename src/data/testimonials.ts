import type { TestimonialBackdrop, TestimonialItem } from "@/types";

/**
 * Local architectural interior backdrops used for the full-bleed
 * editorial stage in TestimonialsSection.
 *
 * Note: These are architectural environment assets, not customer
 * photographs or client portraits.
 */
export const TESTIMONIAL_BACKDROPS: TestimonialBackdrop[] = [
  {
    id: "residential-living",
    src: "/images/services/interior-design.jpg",
    alt: "Sunlit luxury villa living and dining interior in limestone, travertine, and fluted walnut",
    label: "Residential Living",
    category: "Private Villa Interior",
  },
  {
    id: "villa-architecture",
    src: "/images/brand-introduction-villa.jpg",
    alt: "Contemporary luxury villa living space with travertine stone walls, warm walnut paneling, and natural daylight",
    label: "Villa Architecture",
    category: "Bespoke Residence",
  },
  {
    id: "commercial-executive",
    src: "/images/services/commercial-remodeling.jpg",
    alt: "Executive reception and glass-enclosed boardroom featuring travertine stone and walnut paneling",
    label: "Commercial & Executive",
    category: "Workspace & Reception",
  },
];

/**
 * Verified client testimonials dataset.
 *
 * Content integrity policy:
 * Only genuine, verified client feedback should be added to this array.
 * Leave empty until real client testimonials are available.
 *
 * Example entry shape:
 * {
 *   id: "unique-slug",
 *   quote: "Verified client quote...",
 *   clientName: "Client Name",
 *   date: "12 January 2026",
 *   projectType: "Residential Villa",
 *   location: "Kuwait",
 *   rating: 5,
 * }
 */
export const TESTIMONIALS: TestimonialItem[] = [];

/**
 * Editorial brand copy displayed when no verified client reviews
 * have been published yet. Clearly presented as Studio Note / Brand Copy,
 * never as a customer testimonial.
 */
export const TESTIMONIALS_EDITORIAL_FALLBACK = {
  label: "Studio Note · Brand Copy",
  statement:
    "Every space tells a story. We look forward to sharing the voices behind ours.",
  supportingCopy:
    "Verified client reflections from our residential, office, and retail commissions will be published here as completed spaces are handed over and documented.",
} as const;
