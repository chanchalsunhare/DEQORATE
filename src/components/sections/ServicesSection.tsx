"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { motionConfig } from "@/config/motion";
import { cn } from "@/lib/utils";

export interface ServiceItem {
  number: string;
  title: string;
  category: string;
  description: string;
  image: string;
  imageAlt: string;
}

export const SERVICES: ServiceItem[] = [
  {
    number: "01",
    title: "Interior Design & Decoration",
    category: "Residential & Commercial",
    description:
      "Plan residential and commercial interiors around everyday use. Explore room layouts, materials, lighting direction, and decorative finishes.",
    image: "/images/services/interior-design.jpg",
    imageAlt:
      "Sunlit luxury villa living and dining interior in limestone, travertine, and fluted walnut",
  },
  {
    number: "02",
    title: "Exterior Design & Facades",
    category: "Architecture & Entrances",
    description:
      "Consider entrances, facade composition, and complementary finishes to improve the exterior character of your property.",
    image: "/images/brand-introduction-villa.jpg",
    imageAlt:
      "Contemporary architectural villa thresholds with travertine stone and warm bronze detailing",
  },
  {
    number: "03",
    title: "Residential Renovation",
    category: "Villas & Apartments",
    description:
      "Refresh apartments, villas, and existing homes. Discuss priorities, room changes, and finishing works within an agreed renovation scope.",
    image: "/images/services/interior-design.jpg",
    imageAlt:
      "Renovated residential interior with natural stone surfaces, bespoke millwork, and warm daylight",
  },
  {
    number: "04",
    title: "Office & Commercial Remodeling",
    category: "Workspaces & Coordination",
    description:
      "Coordinate workspaces, reception areas, and meeting rooms, including agreed civil, electrical, and plumbing works.",
    image: "/images/services/commercial-remodeling.jpg",
    imageAlt:
      "Executive reception and glass-enclosed boardroom featuring travertine stone and walnut paneling",
  },
  {
    number: "05",
    title: "Retail & Perfume-Shop Interiors",
    category: "Boutiques & Displays",
    description:
      "Shape shops around displays and customer movement. Discuss perfume sampling counters, shelving, lighting, checkout areas, and finishes.",
    image: "/images/services/commercial-remodeling.jpg",
    imageAlt:
      "Bespoke commercial interior with tailored architectural lighting and refined display millwork",
  },
  {
    number: "06",
    title: "Civil Repair & Property Maintenance",
    category: "Technical Care & Upkeep",
    description:
      "Review repair and upkeep needs for homes and businesses. Assess existing conditions and define the necessary maintenance works.",
    image: "/images/brand-introduction-villa.jpg",
    imageAlt:
      "Precision architectural finishes, stone joints, and concealed ceiling craftsmanship",
  },
];

export function ServicesSection() {
  const shouldReduceMotion = useReducedMotion();
  const [[activeIndex, direction], setActiveState] = useState<[number, number]>([
    0, 1,
  ]);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);

  const selectService = (nextIndex: number) => {
    setActiveState(([prevIndex]) => {
      if (prevIndex === nextIndex) return [prevIndex, 1];
      return [nextIndex, nextIndex > prevIndex ? 1 : -1];
    });
  };

  // Automatically update active service & image as user scrolls through rows
  useEffect(() => {
    const elements = itemRefs.current.filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-service-index"));
            if (!Number.isNaN(idx)) {
              selectService(idx);
            }
          }
        }
      },
      {
        rootMargin: "-42% 0px -42% 0px",
        threshold: 0,
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const activeService = SERVICES[activeIndex];

  const revealInitial = shouldReduceMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 20 };

  const revealAnimate = { opacity: 1, y: 0 };

  const createTransition = (delay = 0) => ({
    duration: shouldReduceMotion ? 0.01 : motionConfig.duration.reveal,
    delay: shouldReduceMotion ? 0 : delay,
    ease: motionConfig.ease.luxury,
  });

  return (
    <Section
      id="services"
      hairlineTop
      className="relative overflow-x-clip bg-background"
    >
      <Container>
        {/* Top Editorial Header */}
        <div className="border-b border-border-subtle pb-10 sm:pb-14 lg:pb-16">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <motion.p
              initial={revealInitial}
              whileInView={revealAnimate}
              viewport={motionConfig.viewport}
              transition={createTransition(0)}
              className="eyebrow"
            >
              What We Do
            </motion.p>

            <motion.span
              initial={revealInitial}
              whileInView={revealAnimate}
              viewport={motionConfig.viewport}
              transition={createTransition(0.06)}
              className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted"
            >
              03 / Services &amp; Scope
            </motion.span>
          </div>

          <div className="mt-6 flex flex-col gap-6 lg:mt-8 lg:flex-row lg:items-end lg:justify-between">
            <motion.h2
              initial={revealInitial}
              whileInView={revealAnimate}
              viewport={motionConfig.viewport}
              transition={createTransition(0.12)}
              className="font-display max-w-3xl text-4xl text-foreground sm:text-5xl md:text-6xl lg:text-7xl"
            >
              Designed Beyond{" "}
              <span className="italic text-accent">Expectations.</span>
            </motion.h2>

            <motion.p
              initial={revealInitial}
              whileInView={revealAnimate}
              viewport={motionConfig.viewport}
              transition={createTransition(0.18)}
              className="max-w-md text-sm font-light leading-relaxed text-muted sm:text-base"
            >
              Thoughtfully designed spaces where architecture, aesthetics and
              functionality come together—across residential and commercial
              interiors, exterior facades, remodeling, and property care.
            </motion.p>
          </div>
        </div>

        {/* Asymmetrical Editorial Services Layout */}
        <div className="mt-12 grid grid-cols-1 items-start gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-14">
          {/* Desktop Left Column: Sticky Architectural Image Preview */}
          <div className="hidden lg:col-span-5 lg:block lg:sticky lg:top-28">
            <motion.div
              initial={
                shouldReduceMotion
                  ? { opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }
                  : { opacity: 0, clipPath: "inset(10% 0% 0% 0%)" }
              }
              whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
              viewport={motionConfig.viewport}
              transition={{
                duration: shouldReduceMotion ? 0.01 : motionConfig.duration.slow,
                ease: motionConfig.ease.editorial,
              }}
              className="relative aspect-[3/4] w-full overflow-hidden border border-border-subtle bg-surface-1"
            >
              <AnimatePresence initial={false} custom={direction} mode="popLayout">
                <motion.div
                  key={activeService.number}
                  custom={direction}
                  variants={{
                    enter: (dir: number) =>
                      shouldReduceMotion
                        ? { x: 0, opacity: 1 }
                        : { x: dir > 0 ? "100%" : "-100%", opacity: 1 },
                    center: { x: "0%", opacity: 1 },
                    exit: (dir: number) =>
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { x: dir > 0 ? "-35%" : "35%", opacity: 1 },
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    duration: shouldReduceMotion
                      ? 0.01
                      : motionConfig.duration.base,
                    ease: motionConfig.ease.luxury,
                  }}
                  className="absolute inset-0 h-full w-full will-change-transform"
                >
                  <Image
                    src={activeService.image}
                    alt={activeService.imageAlt}
                    fill
                    sizes="40vw"
                    className="object-cover"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Subtle bottom caption bar */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0c0b0a]/75 via-[#0c0b0a]/25 to-transparent"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-6">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#d6c3a8]">
                    {activeService.category}
                  </p>
                  <p className="font-display mt-1 text-2xl text-[#f5f2eb]">
                    {activeService.title}
                  </p>
                </div>
                <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#f5f2eb]/80">
                  {activeService.number} / 0{SERVICES.length}
                </span>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Numbered Architectural Service Index */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-border-subtle border-t border-b border-border-subtle">
              {SERVICES.map((service, index) => {
                const isActive = index === activeIndex;

                return (
                  <motion.article
                    key={service.number}
                    ref={(el) => {
                      itemRefs.current[index] = el;
                    }}
                    data-service-index={index}
                    initial={revealInitial}
                    whileInView={revealAnimate}
                    viewport={motionConfig.viewport}
                    transition={createTransition(0.05 * index)}
                    onMouseEnter={() => selectService(index)}
                    onFocusCapture={() => selectService(index)}
                    className={cn(
                      "group py-8 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:py-10",
                      isActive ? "bg-transparent" : ""
                    )}
                  >
                    {/* Mobile & Tablet Inline Visual */}
                    <div className="media-frame relative mb-6 aspect-[4/3] w-full border border-border-subtle lg:hidden">
                      <Image
                        src={service.image}
                        alt={service.imageAlt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="object-cover"
                      />
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-8">
                      {/* Service Number */}
                      <div className="flex items-center justify-between sm:w-16 sm:shrink-0 sm:pt-1.5">
                        <span
                          className={cn(
                            "text-[11px] font-medium uppercase tracking-[0.28em] transition-colors duration-300",
                            isActive
                              ? "text-accent"
                              : "text-muted group-hover:text-accent"
                          )}
                        >
                          {service.number}
                        </span>
                        <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-muted sm:hidden">
                          {service.category}
                        </span>
                      </div>

                      {/* Service Details */}
                      <div className="flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-3">
                          <h3
                            className={cn(
                              "font-display text-2xl transition-colors duration-300 sm:text-3xl lg:text-[2.125rem]",
                              isActive
                                ? "text-foreground"
                                : "text-foreground/85 group-hover:text-foreground"
                            )}
                          >
                            {service.title}
                          </h3>

                          <span className="hidden text-[10px] font-medium uppercase tracking-[0.24em] text-muted sm:inline-block">
                            {service.category}
                          </span>
                        </div>

                        <p className="mt-3 max-w-xl text-sm font-light leading-relaxed text-muted sm:text-base">
                          {service.description}
                        </p>

                        <div className="mt-5">
                          <a
                            href="#contact"
                            onClick={() => selectService(index)}
                            className="link-editorial text-[11px] font-medium uppercase tracking-[0.24em] text-foreground/85"
                          >
                            <span>Discuss Your Project</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 text-accent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </div>

        {/* Scope Disclosure & CTA */}
        <motion.div
          initial={revealInitial}
          whileInView={revealAnimate}
          viewport={motionConfig.viewport}
          transition={createTransition(0.15)}
          className="mt-12 flex flex-col gap-6 pt-2 sm:mt-16 lg:flex-row lg:items-center lg:justify-between"
        >
          <p className="max-w-2xl text-xs font-light leading-relaxed text-muted sm:text-sm">
            Painting, flooring, tiling, ceilings, partitions, and related
            finishes are discussed alongside civil, electrical, and plumbing
            requirements. All works are subject to assessment, an agreed scope,
            and quotation.
          </p>

          <Button href="#contact" variant="outline" className="self-start lg:self-auto">
            <span>Discuss Your Scope</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          </Button>
        </motion.div>
      </Container>
    </Section>
  );
}
