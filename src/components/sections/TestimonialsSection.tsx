"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { motionConfig } from "@/config/motion";
import {
  TESTIMONIAL_BACKDROPS,
  TESTIMONIALS,
  TESTIMONIALS_EDITORIAL_FALLBACK,
} from "@/data/testimonials";
import { gsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const SWIPE_THRESHOLD_PX = 48;

export function TestimonialsSection() {
  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);

  const [[activeIndex, direction], setSlideState] = useState<[number, number]>([
    0, 1,
  ]);

  const hasTestimonials = TESTIMONIALS.length > 0;
  const slideCount = hasTestimonials
    ? TESTIMONIALS.length
    : TESTIMONIAL_BACKDROPS.length;
  const safeIndex = slideCount > 0 ? Math.min(activeIndex, slideCount - 1) : 0;
  const canNavigate = slideCount > 1;

  const activeTestimonial = hasTestimonials ? TESTIMONIALS[safeIndex] : null;
  const fallbackBackdrop =
    TESTIMONIAL_BACKDROPS[safeIndex % TESTIMONIAL_BACKDROPS.length];

  const activeBackdropSrc =
    activeTestimonial?.backdropSrc ?? fallbackBackdrop.src;
  const activeBackdropAlt =
    activeTestimonial?.backdropAlt ?? fallbackBackdrop.alt;
  const activeBackdropKey = activeTestimonial?.backdropSrc
    ? `${activeTestimonial.id}-bg`
    : fallbackBackdrop.id;

  // GSAP ScrollTrigger: subtle background depth & editorial content reveal
  useEffect(() => {
    const root = sectionRef.current;
    const parallaxEl = parallaxRef.current;
    if (!root) return;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionMq.matches) return;

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>(
        "[data-testimonial-reveal]",
        root
      );

      if (targets.length > 0) {
        gsap.fromTo(
          targets,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: motionConfig.duration.reveal,
            ease: motionConfig.ease.gsapLuxury,
            stagger: 0.08,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: root,
              start: "top 82%",
              once: true,
            },
          }
        );
      }

      if (parallaxEl) {
        gsap.fromTo(
          parallaxEl,
          { yPercent: -3 },
          {
            yPercent: 3,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, []);

  const goToIndex = (nextIndex: number) => {
    if (!canNavigate) return;
    const normalized = (nextIndex + slideCount) % slideCount;
    setSlideState(([prev]) => {
      if (prev === normalized) return [prev, 1];
      return [normalized, normalized > prev ? 1 : -1];
    });
  };

  const handlePrevious = () => {
    goToIndex(safeIndex - 1);
  };

  const handleNext = () => {
    goToIndex(safeIndex + 1);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!canNavigate) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      handlePrevious();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      handleNext();
    }
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!canNavigate) return;
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!canNavigate || touchStartXRef.current === null) return;
    const endX = event.changedTouches[0]?.clientX;
    if (typeof endX !== "number") return;

    const deltaX = endX - touchStartXRef.current;
    touchStartXRef.current = null;

    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) return;
    if (deltaX > 0) {
      handlePrevious();
    } else {
      handleNext();
    }
  };

  const formatIndex = (index: number) => String(index + 1).padStart(2, "0");

  return (
    <Section
      id="testimonials"
      spacing="none"
      hairlineTop
      className="relative overflow-hidden bg-[#181613] text-[#f4f0e8]"
    >
      <div
        ref={sectionRef}
        role={hasTestimonials ? "region" : undefined}
        aria-roledescription={hasTestimonials ? "carousel" : undefined}
        aria-label={
          hasTestimonials
            ? "Client testimonials"
            : "Client experiences and architectural environments"
        }
        tabIndex={canNavigate ? 0 : undefined}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative flex min-h-[34rem] items-center py-24 focus-visible:outline-1 focus-visible:outline-[#d6c3a8] sm:min-h-[38rem] sm:py-32 lg:min-h-[43rem] lg:py-40"
      >
        {/* Full-Section Architectural Background with Coordinated Crossfade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div ref={parallaxRef} className="relative h-[108%] w-full -top-[4%]">
            <AnimatePresence mode="sync" initial={false}>
              <motion.div
                key={activeBackdropKey}
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, scale: 1.04 }
                }
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0.01 : 0.95,
                  ease: motionConfig.ease.luxury,
                }}
                className="absolute inset-0 h-full w-full will-change-[opacity,transform]"
              >
                <Image
                  src={activeBackdropSrc}
                  alt={activeBackdropAlt}
                  fill
                  priority={safeIndex === 0}
                  sizes="100vw"
                  className="object-cover object-center"
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Intrio-inspired Dark Architectural Scrim for Crisp Legibility */}
          <div className="absolute inset-0 bg-[#151310]/68" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#151310]/45 via-transparent to-[#151310]/70" />
        </div>

        {/* Foreground Intrio-Inspired Two-Column Composition */}
        <Container className="relative z-10">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Subtitle & Architectural Heading */}
            <div className="lg:col-span-4">
              <div
                data-testimonial-reveal
                className="flex items-center justify-between gap-4 lg:justify-start lg:gap-6"
              >
                <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-[#d6c3a8]">
                  Client Experiences
                </p>
                <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#f4f0e8]/55">
                  04
                </span>
              </div>

              <div
                data-testimonial-reveal
                aria-hidden="true"
                className="mt-5 h-px w-12 bg-[#a98c68]/75"
              />

              <h2
                data-testimonial-reveal
                className="font-display mt-6 text-3xl text-[#f4f0e8] sm:text-4xl lg:text-[3.125rem]"
              >
                Words That Reflect{" "}
                <span className="italic text-[#d6c3a8]">Our Work.</span>
              </h2>
            </div>

            {/* Right Column: Prominent Quote / Studio Note + Coordinated Controls */}
            <div data-testimonial-reveal className="lg:col-span-7 lg:col-start-6">
              {hasTestimonials && activeTestimonial ? (
                <div>
                  <div className="min-h-[13.5rem] sm:min-h-[14.5rem]">
                    <AnimatePresence mode="wait" custom={direction}>
                      <motion.figure
                        key={activeTestimonial.id}
                        custom={direction}
                        initial={
                          shouldReduceMotion
                            ? { opacity: 1, y: 0 }
                            : { opacity: 0, y: direction > 0 ? 12 : -12 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          shouldReduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: direction > 0 ? -10 : 10 }
                        }
                        transition={{
                          duration: shouldReduceMotion
                            ? 0.01
                            : motionConfig.duration.base,
                          ease: motionConfig.ease.luxury,
                        }}
                      >
                        {typeof activeTestimonial.rating === "number" &&
                          activeTestimonial.rating > 0 && (
                            <div
                              className="mb-5 flex items-center gap-1.5"
                              aria-label={`Rated ${activeTestimonial.rating} out of 5`}
                            >
                              {Array.from({ length: 5 }).map((_, starIndex) => (
                                <Star
                                  key={starIndex}
                                  className={cn(
                                    "h-3.5 w-3.5",
                                    starIndex <
                                      Math.round(activeTestimonial.rating!)
                                      ? "fill-[#d6c3a8] text-[#d6c3a8]"
                                      : "text-[#f4f0e8]/25"
                                  )}
                                  aria-hidden="true"
                                />
                              ))}
                            </div>
                          )}

                        <blockquote className="font-display text-2xl leading-[1.24] text-[#f4f0e8] sm:text-3xl md:text-4xl lg:text-[2.65rem]">
                          &ldquo;{activeTestimonial.quote}&rdquo;
                        </blockquote>

                        <figcaption className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-[0.22em] text-[#d6c3a8]">
                          <span className="font-medium text-[#f4f0e8]">
                            {activeTestimonial.clientName}
                          </span>
                          {(activeTestimonial.projectType ||
                            activeTestimonial.location ||
                            activeTestimonial.date) && (
                            <span className="text-[#f4f0e8]/65">
                              {[
                                activeTestimonial.projectType,
                                activeTestimonial.location,
                                activeTestimonial.date,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                          )}
                        </figcaption>
                      </motion.figure>
                    </AnimatePresence>
                  </div>

                  {canNavigate && (
                    <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-[#f4f0e8]/15 pt-6">
                      <div
                        role="tablist"
                        aria-label="Testimonial pagination"
                        className="flex items-center gap-2.5"
                      >
                        {TESTIMONIALS.map((item, idx) => {
                          const isCurrent = idx === safeIndex;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              role="tab"
                              aria-selected={isCurrent}
                              aria-label={`View testimonial ${idx + 1} of ${slideCount}`}
                              onClick={() => goToIndex(idx)}
                              className={cn(
                                "h-0.5 cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                                isCurrent
                                  ? "w-10 bg-[#d6c3a8]"
                                  : "w-4 bg-[#f4f0e8]/30 hover:w-6 hover:bg-[#d6c3a8]/70"
                              )}
                            />
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={handlePrevious}
                          aria-label="Previous testimonial"
                          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#f4f0e8]/25 text-[#f4f0e8] transition-colors duration-300 hover:border-[#d6c3a8] hover:text-[#d6c3a8]"
                        >
                          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={handleNext}
                          aria-label="Next testimonial"
                          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#f4f0e8]/25 text-[#f4f0e8] transition-colors duration-300 hover:border-[#d6c3a8] hover:text-[#d6c3a8]"
                        >
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Editorial Brand Copy Fallback with Coordinated Architectural Backdrop Transitions */
                <div>
                  <div className="inline-flex items-center border border-[#d6c3a8]/35 bg-[#151310]/45 px-3.5 py-1.5 backdrop-blur-sm">
                    <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#d6c3a8]">
                      {TESTIMONIALS_EDITORIAL_FALLBACK.label}
                    </span>
                  </div>

                  <p className="font-display mt-6 text-2xl leading-[1.24] text-[#f4f0e8] sm:text-3xl md:text-4xl lg:text-[2.65rem]">
                    {TESTIMONIALS_EDITORIAL_FALLBACK.statement}
                  </p>

                  <p className="mt-5 max-w-xl text-sm font-light leading-relaxed text-[#f4f0e8]/80 sm:text-base">
                    {TESTIMONIALS_EDITORIAL_FALLBACK.supportingCopy}
                  </p>

                  {/* Coordinated Backdrop Environment Indicator & Controls */}
                  <div className="mt-10 flex flex-col gap-5 border-t border-[#f4f0e8]/18 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-h-[2.25rem]">
                      <AnimatePresence mode="wait" custom={direction}>
                        <motion.div
                          key={fallbackBackdrop.id}
                          initial={
                            shouldReduceMotion
                              ? { opacity: 1, y: 0 }
                              : { opacity: 0, y: 6 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          exit={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, y: -6 }
                          }
                          transition={{
                            duration: shouldReduceMotion
                              ? 0.01
                              : motionConfig.duration.base,
                            ease: motionConfig.ease.luxury,
                          }}
                          aria-live="polite"
                          className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
                        >
                          <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#d6c3a8]">
                            {formatIndex(safeIndex)} · {fallbackBackdrop.label}
                          </span>
                          <span className="text-xs font-light text-[#f4f0e8]/65">
                            {fallbackBackdrop.category}
                          </span>
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-5 sm:justify-end">
                      <div
                        role="tablist"
                        aria-label="Architectural environment backdrops"
                        className="flex items-center gap-2"
                      >
                        {TESTIMONIAL_BACKDROPS.map((backdrop, idx) => {
                          const isCurrent = idx === safeIndex;
                          return (
                            <button
                              key={backdrop.id}
                              type="button"
                              role="tab"
                              aria-selected={isCurrent}
                              aria-label={`View ${backdrop.label} architectural backdrop`}
                              onClick={() => goToIndex(idx)}
                              className={cn(
                                "h-0.5 cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                                isCurrent
                                  ? "w-9 bg-[#d6c3a8]"
                                  : "w-4 bg-[#f4f0e8]/30 hover:w-6 hover:bg-[#d6c3a8]/70"
                              )}
                            />
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handlePrevious}
                          aria-label="Previous architectural backdrop"
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#f4f0e8]/25 text-[#f4f0e8] transition-colors duration-300 hover:border-[#d6c3a8] hover:text-[#d6c3a8]"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={handleNext}
                          aria-label="Next architectural backdrop"
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#f4f0e8]/25 text-[#f4f0e8] transition-colors duration-300 hover:border-[#d6c3a8] hover:text-[#d6c3a8]"
                        >
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Container>
      </div>
    </Section>
  );
}
