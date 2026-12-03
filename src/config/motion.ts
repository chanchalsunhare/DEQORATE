export const motionConfig = {
  ease: {
    luxury: [0.22, 1, 0.36, 1] as const,
    editorial: [0.16, 1, 0.3, 1] as const,
    gsapLuxury: "power3.out",
    gsapEditorial: "expo.out",
  },
  duration: {
    fast: 0.24,
    base: 0.48,
    reveal: 0.85,
    slow: 1.2,
  },
  viewport: {
    once: true,
    amount: 0.2,
  },
} as const;
