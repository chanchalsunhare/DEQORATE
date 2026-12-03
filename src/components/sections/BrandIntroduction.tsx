"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { motionConfig } from "@/config/motion";

export function BrandIntroduction() {
  const shouldReduceMotion = useReducedMotion();
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: imageContainerRef,
    offset: ["start end", "end start"],
  });

  const parallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? ["0%", "0%"] : ["-4%", "4%"]
  );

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
      id="about"
      hairlineTop
      className="relative overflow-hidden bg-background"
    >
      <Container>
        {/* Top Editorial Header: Eyebrow + Decorative Index + Headline */}
        <div className="border-b border-border-subtle pb-10 sm:pb-14 lg:pb-16">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <motion.p
              initial={revealInitial}
              whileInView={revealAnimate}
              viewport={motionConfig.viewport}
              transition={createTransition(0)}
              className="eyebrow"
            >
              The Art of Refined Living
            </motion.p>

            <motion.span
              initial={revealInitial}
              whileInView={revealAnimate}
              viewport={motionConfig.viewport}
              transition={createTransition(0.06)}
              className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted"
            >
              01 / Our Philosophy
            </motion.span>
          </div>

          <motion.h2
            initial={revealInitial}
            whileInView={revealAnimate}
            viewport={motionConfig.viewport}
            transition={createTransition(0.12)}
            className="font-display mt-6 max-w-4xl text-4xl text-foreground sm:mt-8 sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Spaces That Reflect
            <br />
            <span className="italic text-accent">The Art of Living.</span>
          </motion.h2>
        </div>

        {/* Asymmetrical Two-Column Editorial Content */}
        <div className="mt-12 grid grid-cols-1 items-start gap-12 sm:mt-14 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Editorial Narrative & CTA */}
          <div className="flex flex-col justify-between lg:col-span-5 lg:pt-8">
            <div className="space-y-6">
              <motion.p
                initial={revealInitial}
                whileInView={revealAnimate}
                viewport={motionConfig.viewport}
                transition={createTransition(0.18)}
                className="text-base font-light leading-relaxed text-foreground/90 sm:text-lg sm:leading-relaxed"
              >
                At DEQORATE, we believe exceptional interiors are more than
                beautiful spaces. They are thoughtful expressions of
                individuality, crafted through a balance of architecture,
                materials, light and detail.
              </motion.p>

              <motion.p
                initial={revealInitial}
                whileInView={revealAnimate}
                viewport={motionConfig.viewport}
                transition={createTransition(0.26)}
                className="text-sm font-light leading-relaxed text-muted sm:text-base sm:leading-relaxed"
              >
                From contemporary residences to refined commercial environments,
                we bring vision and craftsmanship together to create spaces that
                feel timeless, personal and extraordinary.
              </motion.p>
            </div>

            <motion.div
              initial={revealInitial}
              whileInView={revealAnimate}
              viewport={motionConfig.viewport}
              transition={createTransition(0.34)}
              className="mt-10 pt-2 sm:mt-12"
            >
              <a
                href="#about"
                className="link-editorial group text-xs font-medium uppercase tracking-[0.24em]"
              >
                <span>Discover Our Approach</span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-accent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
            </motion.div>
          </div>

          {/* Right Column: Supporting Architectural Photography */}
          <div className="lg:col-span-6 lg:col-start-7">
            <motion.div
              ref={imageContainerRef}
              initial={
                shouldReduceMotion
                  ? { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }
                  : { clipPath: "inset(14% 0% 0% 0%)", opacity: 0 }
              }
              whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
              viewport={motionConfig.viewport}
              transition={{
                duration: shouldReduceMotion ? 0.01 : motionConfig.duration.slow,
                delay: shouldReduceMotion ? 0 : 0.15,
                ease: motionConfig.ease.editorial,
              }}
              className="media-frame relative aspect-[4/5] w-full border border-border-subtle shadow-[0_24px_60px_-24px_rgba(37,35,31,0.14)]"
            >
              <motion.div
                style={{ y: parallaxY }}
                className="relative h-full w-full scale-[1.08]"
              >
                <Image
                  src="/images/brand-introduction-villa.jpg"
                  alt="Contemporary luxury Dubai villa living room with travertine stone walls, warm walnut paneling, and natural daylight"
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover"
                />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
