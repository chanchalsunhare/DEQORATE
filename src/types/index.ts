export type MediaSource = {
  desktop: string;
  mobile?: string;
  alt: string;
};

export type NavItem = {
  label: string;
  href: string;
};

export type TestimonialItem = {
  id: string;
  quote: string;
  clientName: string;
  date?: string;
  avatarUrl?: string;
  avatarAlt?: string;
  projectType?: string;
  location?: string;
  rating?: number;
  source?: string;
  backdropSrc?: string;
  backdropAlt?: string;
};

export type TestimonialBackdrop = {
  id: string;
  src: string;
  alt: string;
  label: string;
  category: string;
};

export type FAQItem = {
  id: string;
  number: string;
  question: string;
  answer: string;
};
