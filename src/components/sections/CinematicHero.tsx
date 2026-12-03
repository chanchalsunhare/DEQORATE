"use client";

import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/ui/Container";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { motionConfig } from "@/config/motion";

const DESKTOP_VIDEO_SRC = "/videos/desktop/office-tour-scroll.mp4";
const MOBILE_VIDEO_SRC = "/videos/mobile/office-tour-scroll-mobile.mp4";
const DESKTOP_MEDIA_QUERY = "(min-width: 768px)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const SEEK_EPSILON_SECONDS = 0.016;
const SCENE_HYSTERESIS_SECONDS = 0.18;

interface SceneCopy {
  id: string;
  eyebrow: string;
  titleLine1: string;
  titleAccent: string;
  description: string;
}

const SCENE_COPY: readonly SceneCopy[] = [
  {
    id: "opening",
    eyebrow: "DEQORATE Studio · Kuwait",
    titleLine1: "Interior Architecture",
    titleAccent: "& Bespoke Design.",
    description:
      "Crafting timeless residential and commercial spaces in Kuwait through precision, materiality, and light.",
  },
  {
    id: "reception",
    eyebrow: "01 / The Reception",
    titleLine1: "Spaces That Tell",
    titleAccent: "Your Story.",
    description:
      "An architectural threshold of sculpted stone, warm timber, and brass—setting the tone for every client journey.",
  },
  {
    id: "brand-wall",
    eyebrow: "02 / Signature Identity",
    titleLine1: "Where Creativity",
    titleAccent: "Begins.",
    description:
      "Illuminated Arabic calligraphy set against textured basalt stone—anchoring DEQORATE's architectural philosophy.",
  },
  {
    id: "main-hall",
    eyebrow: "03 / Design Studio",
    titleLine1: "Collaborative",
    titleAccent: "Precision.",
    description:
      "An open-plan architectural hall overlooking Kuwait's skyline, uniting spatial planners, designers, and project leads.",
  },
  {
    id: "inner-hall",
    eyebrow: "04 / Executive Atelier",
    titleLine1: "Vision Shaped",
    titleAccent: "In Detail.",
    description:
      "From concept sketches to turnkey execution, every material palette and structural detail is curated here.",
  },
  {
    id: "studio-lounge",
    eyebrow: "05 / Client Lounge",
    titleLine1: "Tailored Spaces,",
    titleAccent: "Built to Last.",
    description:
      "A private consultation suite where clients review finishes, lighting studies, and bespoke interior concepts.",
  },
];

// Calibrated start timestamps (seconds) where each room becomes dominant in each asset
const DESKTOP_SCENE_STARTS = [0, 3.2, 5.3, 7.3, 10.3, 13.4] as const;
const MOBILE_SCENE_STARTS = [0, 3.2, 4.9, 7.2, 10.0, 13.4] as const;

function resolveSceneIndex(
  videoTime: number,
  currentIndex: number,
  isDesktop: boolean
): number {
  const starts = isDesktop ? DESKTOP_SCENE_STARTS : MOBILE_SCENE_STARTS;
  let nextIndex = currentIndex;

  while (
    nextIndex < starts.length - 1 &&
    videoTime >= starts[nextIndex + 1] + SCENE_HYSTERESIS_SECONDS
  ) {
    nextIndex += 1;
  }

  while (
    nextIndex > 0 &&
    videoTime <= starts[nextIndex] - SCENE_HYSTERESIS_SECONDS
  ) {
    nextIndex -= 1;
  }

  return nextIndex;
}

export function CinematicHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState(true);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [hasVideoError, setHasVideoError] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);

  // Select desktop (1920x1080) or mobile (1080x1920) video source without downloading both
  useEffect(() => {
    const desktopMq = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const motionMq = window.matchMedia(REDUCED_MOTION_QUERY);

    const updateMedia = () => {
      const desktop = desktopMq.matches;
      setIsDesktop(desktop);
      const nextSrc = desktop ? DESKTOP_VIDEO_SRC : MOBILE_VIDEO_SRC;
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

  // Direct continuous scroll-to-video scrubbing via GSAP ScrollTrigger
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video || !videoSrc || hasVideoError || prefersReducedMotion) {
      return;
    }

    let isMounted = true;
    let duration = 0;
    let hasDuration = false;
    let latestProgress = 0;
    let latestDesiredTime = 0;
    let currentSceneIndex = 0;

    // Keep video paused so scroll position solely drives frames
    video.pause();

    const getMaxTime = () => Math.max(0, duration - 0.04);

    const syncVideoToDesiredTime = () => {
      if (!isMounted || !hasDuration || video.seeking) return;
      const clamped = Math.min(Math.max(latestDesiredTime, 0), getMaxTime());
      if (Math.abs(video.currentTime - clamped) > SEEK_EPSILON_SECONDS) {
        video.currentTime = clamped;
      }
    };

    const syncDuration = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        duration = video.duration;
        hasDuration = true;
        latestDesiredTime = latestProgress * getMaxTime();
        syncVideoToDesiredTime();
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

    const handleSeeked = () => {
      syncVideoToDesiredTime();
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
            syncVideoToDesiredTime();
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
    video.addEventListener("seeked", handleSeeked);
    window.addEventListener("touchstart", unlockMobileVideo, {
      passive: true,
      once: true,
    });

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=500%",
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          latestProgress = self.progress;

          if (hasDuration) {
            latestDesiredTime = self.progress * getMaxTime();
            syncVideoToDesiredTime();

            const nextScene = resolveSceneIndex(
              latestDesiredTime,
              currentSceneIndex,
              isDesktop
            );
            if (nextScene !== currentSceneIndex) {
              currentSceneIndex = nextScene;
              setActiveSceneIndex(nextScene);
            }
          }

          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${self.progress})`;
          }
        },
      });
    }, section);

    // Ensure downstream triggers (e.g. Header) recalculate after pinSpacing is applied
    ScrollTrigger.refresh();

    // Subtle entrance reveal for editorial typography
    const introCtx = gsap.context(() => {
      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: motionConfig.duration.reveal,
            ease: motionConfig.ease.gsapLuxury,
            clearProps: "transform",
          }
        );
      }
    }, section);

    return () => {
      isMounted = false;
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("canplay", handleCanPlay);
      video.removeEventListener("seeked", handleSeeked);
      window.removeEventListener("touchstart", unlockMobileVideo);
      ctx.revert();
      introCtx.revert();
    };
  }, [videoSrc, isDesktop, hasVideoError, prefersReducedMotion]);

  const activeScene = SCENE_COPY[activeSceneIndex] ?? SCENE_COPY[0];

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="DEQORATE Studio Tour"
      className="relative h-dvh w-full overflow-hidden bg-[#0c0b0a] text-[#f5f2eb]"
    >
      {/* Background Video Layer */}
      {videoSrc && !hasVideoError ? (
        <video
          ref={videoRef}
          key={videoSrc}
          src={videoSrc}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          onLoadedData={() => setIsVideoReady(true)}
          onError={() => setHasVideoError(true)}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            isVideoReady ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,#1b1815_0%,#0c0b0a_75%)]"
        />
      )}

      {/* Subtle Editorial Scrims for Readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c0b0a]/85 via-[#0c0b0a]/20 to-[#0c0b0a]/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0c0b0a]/55 via-transparent to-transparent"
      />

      {/* Bottom Editorial Introduction */}
      <div className="relative z-10 flex h-full flex-col justify-end pb-10 sm:pb-14">
        <Container>
          <div ref={contentRef} className="max-w-xl">
            <p className="eyebrow !text-[#d6bc9c]">{activeScene.eyebrow}</p>
            <h1 className="font-display mt-3 text-4xl text-[#f5f2eb] sm:text-6xl lg:text-7xl">
              {activeScene.titleLine1}
              <br />
              <span className="italic text-[#d6bc9c]">
                {activeScene.titleAccent}
              </span>
            </h1>
            <p className="mt-4 max-w-md text-sm font-light leading-relaxed text-[#f5f2eb]/80 sm:text-base">
              {activeScene.description}
            </p>
          </div>
        </Container>
      </div>

      {/* Subtle Architectural Progress Hairline */}
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-px bg-[#f5f2eb]/15"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left scale-x-0 bg-[#d6bc9c]"
          />
        </div>
      )}
    </section>
  );
}
