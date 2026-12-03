"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { motionConfig } from "@/config/motion";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const DESKTOP_VIDEO_SRC = "/videos/desktop/home-tour-scroll.mp4";
const MOBILE_VIDEO_SRC = "/videos/mobile/home-tour-scroll-mobile.mp4";
const DESKTOP_MEDIA_QUERY = "(min-width: 768px)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

interface HomeTourChapter {
  label: string;
  title: string;
  accent: string;
  startProgress: number;
}

const HOME_TOUR_CHAPTERS: readonly HomeTourChapter[] = [
  {
    label: "01 / The Arrival",
    title: "Beyond Beautiful",
    accent: "Spaces",
    startProgress: 0,
  },
  {
    label: "02 / Grand Foyer",
    title: "Designed Around the",
    accent: "Art of Living",
    startProgress: 0.15,
  },
  {
    label: "03 / Kitchen & Dining",
    title: "A Personal Expression",
    accent: "of Comfort",
    startProgress: 0.35,
  },
  {
    label: "04 / Threshold & Craft",
    title: "Every Detail Has",
    accent: "a Purpose",
    startProgress: 0.53,
  },
  {
    label: "05 / Primary Suite",
    title: "Crafted With",
    accent: "Intention",
    startProgress: 0.7,
  },
];

const CHAPTER_HYSTERESIS = 0.015;

function resolveHomeTourChapter(progress: number, currentIndex: number): number {
  let nextIndex = currentIndex;

  while (
    nextIndex < HOME_TOUR_CHAPTERS.length - 1 &&
    progress >= HOME_TOUR_CHAPTERS[nextIndex + 1].startProgress + CHAPTER_HYSTERESIS
  ) {
    nextIndex += 1;
  }

  while (
    nextIndex > 0 &&
    progress <= HOME_TOUR_CHAPTERS[nextIndex].startProgress - CHAPTER_HYSTERESIS
  ) {
    nextIndex -= 1;
  }

  return nextIndex;
}

export function HomeTourShowcase() {
  const shouldReduceMotion = useReducedMotion();

  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [hasVideoError, setHasVideoError] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);

  // Select desktop (16:9) or mobile (9:16) source responsively without downloading both
  useEffect(() => {
    const desktopMq = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const motionMq = window.matchMedia(REDUCED_MOTION_QUERY);

    const updateMedia = () => {
      const nextSrc = desktopMq.matches ? DESKTOP_VIDEO_SRC : MOBILE_VIDEO_SRC;
      setVideoSrc((prev) => {
        if (prev !== nextSrc) {
          setIsVideoReady(false);
          setHasVideoError(false);
        }
        return nextSrc;
      });
    };

    const updateMotion = () => {
      setPrefersReducedMotion(motionMq.matches);
    };

    updateMedia();
    updateMotion();

    desktopMq.addEventListener("change", updateMedia);
    motionMq.addEventListener("change", updateMotion);

    return () => {
      desktopMq.removeEventListener("change", updateMedia);
      motionMq.removeEventListener("change", updateMotion);
    };
  }, []);

  // Scroll-controlled video scrubbing via GSAP ScrollTrigger + rAF
  useEffect(() => {
    const stage = stageRef.current;
    const video = videoRef.current;
    if (!stage || !video || !videoSrc || hasVideoError || prefersReducedMotion) {
      return;
    }

    let rafId: number | null = null;
    let isMounted = true;
    let targetTime = 0;
    let smoothedTime = 0;
    let duration = 0;
    let hasDuration = false;

    // Ensure video remains paused at frame 0 so scroll controls playback
    video.pause();

    const syncDuration = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        duration = video.duration;
        hasDuration = true;
      }
    };

    const handleLoadedMetadata = () => {
      syncDuration();
      if (video.readyState >= 2) {
        setIsVideoReady(true);
      }
    };

    const handleCanPlay = () => {
      syncDuration();
      setIsVideoReady(true);
    };

    // Unlock video frame rendering on iOS/mobile touch browsers
    let unlocked = false;
    const unlockMobileVideo = () => {
      if (unlocked) return;
      unlocked = true;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            video.pause();
          })
          .catch(() => {
            // Ignore autoplay restriction errors; seeking still works where supported
          });
      }
    };

    if (video.readyState >= 1) {
      handleLoadedMetadata();
    }

    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("canplay", handleCanPlay);
    window.addEventListener("touchstart", unlockMobileVideo, {
      passive: true,
      once: true,
    });

    // Efficient rAF loop: avoids redundant seeks while decoder is busy
    const renderLoop = () => {
      if (!isMounted) return;

      if (hasDuration && !video.seeking) {
        // Gentle interpolation for fluid forward & reverse scrubbing
        smoothedTime += (targetTime - smoothedTime) * 0.25;
        const clampedTime = Math.min(
          Math.max(smoothedTime, 0),
          Math.max(0, duration - 0.04)
        );

        if (Math.abs(video.currentTime - clampedTime) > 0.018) {
          video.currentTime = clampedTime;
        }
      }

      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);

    const ctx = gsap.context(() => {
      let currentChapter = 0;

      ScrollTrigger.create({
        trigger: stage,
        start: "center center",
        end: "+=500%",
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (hasDuration) {
            targetTime = self.progress * Math.max(0, duration - 0.04);
          }

          const nextChapter = resolveHomeTourChapter(
            self.progress,
            currentChapter
          );
          if (nextChapter !== currentChapter) {
            currentChapter = nextChapter;
            setActiveChapterIndex(nextChapter);
          }

          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${self.progress})`;
          }
        },
      });
    }, stage);

    return () => {
      isMounted = false;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("canplay", handleCanPlay);
      window.removeEventListener("touchstart", unlockMobileVideo);
      ctx.revert();
    };
  }, [videoSrc, hasVideoError, prefersReducedMotion]);

  const revealInitial = shouldReduceMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 20 };

  const revealAnimate = { opacity: 1, y: 0 };

  const createTransition = (delay = 0) => ({
    duration: shouldReduceMotion ? 0.01 : motionConfig.duration.reveal,
    delay: shouldReduceMotion ? 0 : delay,
    ease: motionConfig.ease.luxury,
  });

  const activeChapter =
    HOME_TOUR_CHAPTERS[activeChapterIndex] ?? HOME_TOUR_CHAPTERS[0];

  return (
    <Section
      id="home-tour"
      hairlineTop
      className="relative overflow-x-clip bg-background py-20 sm:py-28 lg:py-36"
    >
      <Container>
        {/* Editorial Header */}
        <div className="flex flex-col gap-6 border-b border-border-subtle pb-10 sm:pb-12 lg:flex-row lg:items-end lg:justify-between lg:pb-14">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-start lg:gap-8">
              <motion.p
                initial={revealInitial}
                whileInView={revealAnimate}
                viewport={motionConfig.viewport}
                transition={createTransition(0)}
                className="eyebrow"
              >
                A DEQORATE Residence
              </motion.p>

              <motion.span
                initial={revealInitial}
                whileInView={revealAnimate}
                viewport={motionConfig.viewport}
                transition={createTransition(0.06)}
                className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted lg:hidden"
              >
                02 / Architectural Film
              </motion.span>
            </div>

            <motion.h2
              initial={revealInitial}
              whileInView={revealAnimate}
              viewport={motionConfig.viewport}
              transition={createTransition(0.1)}
              className="font-display mt-5 text-4xl text-foreground sm:text-5xl md:text-6xl lg:text-[4.5rem] xl:text-[5rem]"
            >
              A New Perspective{" "}
              <span className="italic text-accent">on Living.</span>
            </motion.h2>
          </div>

          <div className="flex flex-col items-start gap-4 lg:max-w-md lg:items-end lg:text-right">
            <motion.span
              initial={revealInitial}
              whileInView={revealAnimate}
              viewport={motionConfig.viewport}
              transition={createTransition(0.08)}
              className="hidden text-[11px] font-medium uppercase tracking-[0.28em] text-muted lg:inline-block"
            >
              02 / Architectural Film
            </motion.span>

            <motion.p
              initial={revealInitial}
              whileInView={revealAnimate}
              viewport={motionConfig.viewport}
              transition={createTransition(0.18)}
              className="text-base font-light leading-relaxed text-foreground/80 sm:text-lg"
            >
              Discover the harmony of architecture, material and light through
              spaces designed to feel extraordinary.
            </motion.p>
          </div>
        </div>
      </Container>

      {/* Pinned Scroll-Controlled Video Stage (full-bleed 16:9 on tablet/desktop, full-width 9:16 on mobile) */}
      <div ref={stageRef} className="mt-10 w-full sm:mt-14 lg:mt-16">
        <div className="relative aspect-[9/16] max-h-[88dvh] w-full overflow-hidden border-y border-border-subtle bg-surface-1 md:aspect-video md:max-h-none">
          {videoSrc && !hasVideoError ? (
            <video
              ref={videoRef}
              key={videoSrc}
              src={videoSrc}
              muted
              playsInline
              preload="auto"
              controls={prefersReducedMotion}
              aria-label="DEQORATE luxury residence architectural film"
              onLoadedData={() => setIsVideoReady(true)}
              onError={() => setHasVideoError(true)}
              className={`h-full w-full object-cover transition-opacity duration-700 ${
                isVideoReady ? "opacity-100" : "opacity-0"
              }`}
            />
          ) : null}

          {/* Subtle Loading State */}
          {!isVideoReady && !hasVideoError && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center bg-surface-1"
            >
              <span className="text-[11px] uppercase tracking-[0.28em] text-muted">
                Loading Film
              </span>
            </div>
          )}

          {/* Graceful Error Fallback */}
          {hasVideoError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_50%_40%,var(--surface-2)_0%,var(--background)_80%)] px-6 text-center">
              <p className="eyebrow">A DEQORATE Residence</p>
              <p className="text-sm font-light text-muted">
                Architectural film is currently unavailable.
              </p>
            </div>
          )}

          {/* Subtle Editorial Storytelling Overlay */}
          {!prefersReducedMotion && isVideoReady && !hasVideoError && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-56 bg-gradient-to-t from-[#0c0b0a]/75 via-[#0c0b0a]/30 to-transparent sm:h-64 lg:h-72"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-[16%] z-10 px-5 pb-4 sm:bottom-[18%] sm:px-8 sm:pb-6 lg:px-12 lg:pb-8">
                <div className="max-w-lg transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
                  <p className="font-sans text-[10px] font-medium uppercase tracking-[0.28em] text-[#d6c3a8] sm:text-[11px]">
                    {activeChapter.label}
                  </p>
                  <p className="font-display mt-1.5 text-2xl text-[#f5f2eb] sm:text-4xl lg:text-[2.75rem]">
                    {activeChapter.title}{" "}
                    <span className="italic text-[#d6c3a8]">
                      {activeChapter.accent}
                    </span>
                  </p>
                </div>
              </div>
            </>
          )}

          {/* Subtle Architectural Progress Hairline */}
          {!prefersReducedMotion && !hasVideoError && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-0.5 bg-[#f5f2eb]/20"
            >
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left scale-x-0 bg-[#d6c3a8]"
              />
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
