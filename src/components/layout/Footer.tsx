"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { motionConfig } from "@/config/motion";
import { siteConfig } from "@/config/site";
import { gsap } from "@/lib/gsap";
import type { NavItem } from "@/types";

const FOOTER_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "FAQ", href: "#faq" },
];

export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      setCurrentYear(new Date().getFullYear());
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  // Subtle GSAP ScrollTrigger reveal for footer bands
  useEffect(() => {
    const root = footerRef.current;
    if (!root) return;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionMq.matches) return;

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>(
        "[data-footer-reveal]",
        root
      );
      if (targets.length === 0) return;

      gsap.fromTo(
        targets,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: motionConfig.duration.reveal,
          ease: motionConfig.ease.gsapLuxury,
          stagger: 0.07,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: root,
            start: "top 85%",
            once: true,
          },
        }
      );
    }, root);

    return () => ctx.revert();
  }, []);

  const handleBackToTop = () => {
    window.dispatchEvent(new CustomEvent("deqorate:scroll-to-top"));
  };

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="relative overflow-x-clip"
    >
      {/* A. Final Call-to-Action Area — Light Warm Ivory */}
      <div className="hairline-t section-space bg-background text-foreground">
        <Container>
          <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div
                data-footer-reveal
                className="flex flex-wrap items-center gap-4 lg:gap-6"
              >
                <p className="eyebrow">Start a Project</p>
                <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted">
                  06 / Inquiries
                </span>
              </div>

              <h2
                data-footer-reveal
                className="font-display mt-6 text-4xl text-foreground sm:text-5xl md:text-6xl lg:text-7xl"
              >
                Let&apos;s Create Something
                <br />
                <span className="italic text-accent">Extraordinary.</span>
              </h2>

              <p
                data-footer-reveal
                className="mt-6 max-w-xl text-sm font-light leading-relaxed text-muted sm:text-base"
              >
                Have a space in mind? Let&apos;s discuss how thoughtful design
                can transform it.
              </p>
            </div>

            <div
              data-footer-reveal
              className="flex flex-col items-start gap-4 sm:flex-row sm:items-center lg:flex-col lg:items-end"
            >
              <a
                href={`mailto:${siteConfig.contact.email}?subject=Project%20Inquiry%20%E2%80%94%20DEQORATE`}
                className="group inline-flex items-center justify-center gap-3 border border-foreground bg-foreground px-7 py-4 text-xs font-medium uppercase tracking-[0.22em] text-background transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-accent hover:bg-accent"
              >
                <span>Start a Conversation</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>

              <a
                href={`tel:${siteConfig.contact.tel}`}
                className="link-editorial text-[11px] font-medium uppercase tracking-[0.24em] text-muted"
              >
                <span>Or Call {siteConfig.contact.phone}</span>
              </a>
            </div>
          </div>
        </Container>
      </div>

      {/* B. Main Editorial Footer — Warm Architectural Charcoal (#25231f) */}
      <div className="bg-foreground text-background">
        <div className="py-14 sm:py-16 lg:py-20">
          <Container>
            <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-12">
              {/* Brand Column */}
              <div data-footer-reveal className="lg:col-span-5">
                <a
                  href="#home"
                  className="inline-block font-serif text-xl tracking-[0.28em] text-background transition-colors duration-300 hover:text-accent-soft sm:text-2xl"
                >
                  {siteConfig.name}
                </a>
                <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.28em] text-accent-soft">
                  Interiors &amp; Exterior
                </p>

                <p className="mt-6 max-w-sm text-sm font-light leading-relaxed text-background/70">
                  {siteConfig.description} Civil, electrical, and plumbing works
                  form part of the agreed scope from coordination through
                  handover.
                </p>
              </div>

              {/* Navigation Column */}
              <div data-footer-reveal className="lg:col-span-3">
                <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-background/55">
                  Navigation
                </p>

                <nav aria-label="Footer navigation" className="mt-6">
                  <ul className="flex flex-col gap-3.5">
                    {FOOTER_NAV_ITEMS.map((item) => (
                      <li key={item.href}>
                        <a
                          href={item.href}
                          className="link-editorial text-xs font-medium uppercase tracking-[0.22em] !text-background/85 hover:!text-accent-soft after:bg-accent-soft"
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>

              {/* Verified Contact Column */}
              <div data-footer-reveal className="md:col-span-2 lg:col-span-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-background/55">
                  Studio &amp; Contact
                </p>

                <ul className="mt-6 flex flex-col gap-4 text-sm font-light text-background/85">
                  <li>
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="group inline-flex items-start gap-3 transition-colors duration-300 hover:text-accent-soft"
                    >
                      <Mail
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft"
                        aria-hidden="true"
                      />
                      <span className="break-all">
                        {siteConfig.contact.email}
                      </span>
                    </a>
                  </li>

                  <li>
                    <a
                      href={`tel:${siteConfig.contact.tel}`}
                      className="group inline-flex items-center gap-3 transition-colors duration-300 hover:text-accent-soft"
                    >
                      <Phone
                        className="h-4 w-4 shrink-0 text-accent-soft"
                        aria-hidden="true"
                      />
                      <span>{siteConfig.contact.phone}</span>
                    </a>
                  </li>

                  <li className="flex items-start gap-3 text-background/70">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">
                      {siteConfig.contact.address}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </Container>
        </div>

        {/* C. Bottom Copyright Bar & D. Back-to-Top Control */}
        <div className="border-t border-background/12 py-6 sm:py-7">
          <Container className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-xs font-light tracking-wide text-background/60">
              &copy; {currentYear ?? ""} {siteConfig.name}. All rights reserved.
            </p>

            <button
              type="button"
              onClick={handleBackToTop}
              aria-label="Back to top"
              className="group inline-flex cursor-pointer items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.24em] text-background/80 transition-colors duration-300 hover:text-accent-soft focus-visible:outline-1 focus-visible:outline-accent-soft"
            >
              <span>Back to Top</span>
              <span className="inline-flex h-8 w-8 items-center justify-center border border-background/25 transition-colors duration-300 group-hover:border-accent-soft">
                <ArrowUp
                  className="h-3.5 w-3.5 text-accent-soft transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
            </button>
          </Container>
        </div>
      </div>
    </footer>
  );
}
