"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { motionConfig } from "@/config/motion";
import { siteConfig } from "@/config/site";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types";

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

export function Header() {
  const shouldReduceMotion = useReducedMotion();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  // Keep header transparent across the pinned CinematicHero and transition
  // to the ivory surface as soon as BrandIntroduction (#about) enters the viewport
  useEffect(() => {
    const aboutSection = document.getElementById("about");
    if (!aboutSection) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: aboutSection,
        start: "top bottom-=2px",
        end: "max",
        refreshPriority: -1,
        invalidateOnRefresh: true,
        onEnter: () => setIsScrolled(true),
        onLeaveBack: () => setIsScrolled(false),
        onRefresh: (self) => setIsScrolled(self.isActive),
      });
    });

    // Defer a refresh so pinSpacing from CinematicHero is accounted for
    const refreshId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(refreshId);
      ctx.revert();
    };
  }, []);

  // Lock background scroll (native + Lenis) and handle Escape key while mobile menu is open
  useEffect(() => {
    if (!isMobileMenuOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        menuButtonRef.current?.focus();
      }
      return;
    }

    wasOpenRef.current = true;

    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.classList.add("lenis-stopped");

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.classList.remove("lenis-stopped");
    };
  }, [isMobileMenuOpen]);

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter,padding,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isScrolled
            ? "border-b border-border-subtle bg-background/90 py-4 text-foreground backdrop-blur-md"
            : "border-b border-transparent bg-transparent py-6 text-[#f5f2eb] sm:py-7"
        )}
      >
        <Container className="flex items-center justify-between gap-8">
          {/* Left: Wordmark */}
          <a
            href="#home"
            aria-label={`${siteConfig.name} — Home`}
            className={cn(
              "font-serif text-lg tracking-[0.28em] transition-colors duration-300 sm:text-xl",
              isScrolled
                ? "text-foreground hover:text-accent"
                : "text-[#f5f2eb] hover:text-[#d6bc9c]"
            )}
          >
            {siteConfig.name}
          </a>

          {/* Center/Right: Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-9 lg:flex xl:gap-11"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={cn(
                  "link-editorial text-[11px] font-medium uppercase tracking-[0.24em]",
                  isScrolled
                    ? "text-foreground/80 hover:text-accent"
                    : "!text-[#f5f2eb]/85 hover:!text-[#d6bc9c] after:bg-[#d6bc9c]"
                )}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right: Desktop CTA & Mobile Menu Trigger */}
          <div className="flex items-center gap-4">
            <a
              href="#contact"
              className={cn(
                "group hidden items-center gap-2.5 border px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.22em] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:inline-flex",
                isScrolled
                  ? "border-border-accent bg-transparent text-foreground hover:border-accent hover:bg-accent/10 hover:text-accent"
                  : "border-[#f5f2eb]/35 bg-transparent text-[#f5f2eb] hover:border-[#d6bc9c] hover:bg-[#f5f2eb]/10 hover:text-[#d6bc9c]"
              )}
            >
              <span>Let&apos;s Talk</span>
              <ArrowUpRight
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                  isScrolled ? "text-accent" : "text-[#d6bc9c]"
                )}
                aria-hidden="true"
              />
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label="Open navigation menu"
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center border transition-colors duration-300 lg:hidden",
                isScrolled
                  ? "border-border-default text-foreground hover:border-accent hover:text-accent"
                  : "border-[#f5f2eb]/35 text-[#f5f2eb] hover:border-[#d6bc9c] hover:text-[#d6bc9c]"
              )}
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </Container>
      </header>

      {/* Full-Screen Mobile Navigation Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            data-lenis-prevent
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0.01 : motionConfig.duration.base,
              ease: motionConfig.ease.luxury,
            }}
            className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-background/98 backdrop-blur-xl lg:hidden"
          >
            {/* Top Bar inside Overlay */}
            <div className="border-b border-border-subtle py-6">
              <Container className="flex items-center justify-between">
                <a
                  href="#home"
                  onClick={closeMobileMenu}
                  aria-label={`${siteConfig.name} — Home`}
                  className="font-serif text-lg tracking-[0.28em] text-foreground"
                >
                  {siteConfig.name}
                </a>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeMobileMenu}
                  aria-label="Close navigation menu"
                  className="inline-flex h-10 w-10 items-center justify-center border border-border-default text-foreground transition-colors duration-300 hover:border-accent hover:text-accent"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </Container>
            </div>

            {/* Navigation Links */}
            <Container className="flex flex-1 flex-col justify-center py-12">
              <nav aria-label="Mobile primary navigation">
                <ul className="flex flex-col gap-6 sm:gap-7">
                  {NAV_ITEMS.map((item, index) => (
                    <motion.li
                      key={item.href}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1, y: 0 }
                          : { opacity: 0, y: 18 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 10 }
                      }
                      transition={{
                        duration: shouldReduceMotion
                          ? 0.01
                          : motionConfig.duration.base,
                        delay: shouldReduceMotion ? 0 : 0.06 + index * 0.05,
                        ease: motionConfig.ease.luxury,
                      }}
                    >
                      <a
                        href={item.href}
                        onClick={closeMobileMenu}
                        className="group flex items-baseline gap-5 font-serif text-3xl font-light tracking-wide text-foreground transition-colors duration-300 hover:text-accent sm:text-4xl"
                      >
                        <span className="font-sans text-[11px] font-medium tracking-[0.28em] text-muted transition-colors duration-300 group-hover:text-accent">
                          0{index + 1}
                        </span>
                        <span>{item.label}</span>
                      </a>
                    </motion.li>
                  ))}
                </ul>
              </nav>
            </Container>

            {/* Bottom CTA & Studio Info */}
            <motion.div
              initial={
                shouldReduceMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 12 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
              transition={{
                duration: shouldReduceMotion
                  ? 0.01
                  : motionConfig.duration.base,
                delay: shouldReduceMotion ? 0 : 0.28,
                ease: motionConfig.ease.luxury,
              }}
              className="border-t border-border-subtle py-7"
            >
              <Container className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <a
                  href="#contact"
                  onClick={closeMobileMenu}
                  className="inline-flex w-full items-center justify-center gap-3 border border-border-accent px-6 py-3.5 text-xs font-medium uppercase tracking-[0.22em] text-foreground transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-accent hover:bg-accent/10 hover:text-accent sm:w-auto"
                >
                  <span>Let&apos;s Talk</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                </a>

                <p className="text-[11px] uppercase tracking-[0.28em] text-muted">
                  Interior Architecture &amp; Design
                </p>
              </Container>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
