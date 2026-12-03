"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { motionConfig } from "@/config/motion";
import { FAQS } from "@/data/faqs";
import { gsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";

export function FAQSection() {
  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const [openId, setOpenId] = useState<string | null>(FAQS[0]?.id ?? null);

  // GSAP ScrollTrigger reveal for heading and staggered FAQ rows
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionMq.matches) return;

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>("[data-faq-reveal]", root);
      if (targets.length === 0) return;

      gsap.fromTo(
        targets,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: motionConfig.duration.reveal,
          ease: motionConfig.ease.gsapLuxury,
          stagger: 0.06,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: root,
            start: "top 82%",
            once: true,
          },
        }
      );
    }, root);

    return () => ctx.revert();
  }, []);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <Section
      id="faq"
      hairlineTop
      className="relative overflow-x-clip bg-background"
    >
      <div ref={sectionRef}>
        <Container>
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Column: Editorial Header (sticky on desktop) */}
            <div className="lg:sticky lg:top-28 lg:col-span-5">
              <div
                data-faq-reveal
                className="flex flex-wrap items-center justify-between gap-4 lg:justify-start lg:gap-6"
              >
                <p className="eyebrow">Here to Help</p>

                <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted">
                  05 / Common Questions
                </span>
              </div>

              <div
                data-faq-reveal
                aria-hidden="true"
                className="mt-5 h-px w-12 bg-accent/70"
              />

              <h2
                data-faq-reveal
                className="font-display mt-6 text-4xl text-foreground sm:text-5xl md:text-6xl"
              >
                Questions,
                <br />
                <span className="italic text-accent">
                  Thoughtfully Answered.
                </span>
              </h2>

              <p
                data-faq-reveal
                className="mt-6 max-w-md text-sm font-light leading-relaxed text-muted sm:text-base"
              >
                Explore clear details about DEQORATE&apos;s interior and exterior
                design, renovation, commercial remodeling, and property
                maintenance services.
              </p>

              <div data-faq-reveal className="mt-8 sm:mt-10">
                <a
                  href="#contact"
                  className="link-editorial group text-[11px] font-medium uppercase tracking-[0.24em]"
                >
                  <span>Discuss Your Project</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-accent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>

            {/* Right Column: Numbered Architectural Accordion */}
            <div className="lg:col-span-7">
              <div className="divide-y divide-border-subtle border-t border-b border-border-subtle">
                {FAQS.map((faq) => {
                  const isOpen = openId === faq.id;
                  const triggerId = `faq-trigger-${faq.id}`;
                  const panelId = `faq-panel-${faq.id}`;

                  return (
                    <div key={faq.id} data-faq-reveal>
                      <button
                        type="button"
                        id={triggerId}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleItem(faq.id)}
                        className="group flex w-full cursor-pointer items-start justify-between gap-6 py-6 text-left transition-colors duration-300 focus-visible:outline-1 focus-visible:outline-accent sm:py-7"
                      >
                        <div className="flex flex-1 items-baseline gap-5 sm:gap-8">
                          <span
                            className={cn(
                              "shrink-0 text-[11px] font-medium uppercase tracking-[0.28em] transition-colors duration-300",
                              isOpen
                                ? "text-accent"
                                : "text-muted group-hover:text-accent"
                            )}
                          >
                            {faq.number}
                          </span>

                          <span
                            className={cn(
                              "font-display text-xl leading-[1.28] transition-colors duration-300 sm:text-2xl lg:text-[1.75rem]",
                              isOpen
                                ? "text-foreground"
                                : "text-foreground/85 group-hover:text-foreground"
                            )}
                          >
                            {faq.question}
                          </span>
                        </div>

                        {/* Architectural Plus / Minus Indicator */}
                        <span
                          aria-hidden="true"
                          className={cn(
                            "relative mt-1 flex h-8 w-8 shrink-0 items-center justify-center border transition-colors duration-300 sm:h-9 sm:w-9",
                            isOpen
                              ? "border-accent text-accent"
                              : "border-border-default text-foreground/70 group-hover:border-accent group-hover:text-accent"
                          )}
                        >
                          <span className="h-px w-3 bg-current" />
                          <span
                            className={cn(
                              "absolute h-3 w-px bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                              isOpen ? "scale-y-0" : "scale-y-100"
                            )}
                          />
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={panelId}
                            role="region"
                            aria-labelledby={triggerId}
                            initial={
                              shouldReduceMotion
                                ? { height: "auto", opacity: 1 }
                                : { height: 0, opacity: 0 }
                            }
                            animate={{ height: "auto", opacity: 1 }}
                            exit={
                              shouldReduceMotion
                                ? { height: 0, opacity: 0 }
                                : { height: 0, opacity: 0 }
                            }
                            transition={{
                              duration: shouldReduceMotion ? 0.01 : 0.42,
                              ease: motionConfig.ease.luxury,
                            }}
                            className="overflow-hidden"
                          >
                            <div className="pb-7 pr-4 pl-10 sm:pl-14 sm:pr-12">
                              <p className="max-w-2xl text-sm font-light leading-relaxed text-muted sm:text-base">
                                {faq.answer}
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Container>
      </div>
    </Section>
  );
}
