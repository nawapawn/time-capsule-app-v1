/**
 * Memory Capsule — iOS-Inspired Motion Design Tokens
 * Smooth, natural spring physics and soft easing curves.
 */

export const IOS_EASE = [0.35, 0, 0.15, 1] as const;
export const SPRING_EASE = [0.22, 1, 0.36, 1] as const;
export const SOFT_EASE = [0.4, 0, 0.2, 1] as const;

export const DURATION = {
  fast: 0.18,
  normal: 0.3,
  slow: 0.45,
  reveal: 0.85,
} as const;

export const IOS_SPRING = {
  type: "spring" as const,
  stiffness: 360,
  damping: 30,
  mass: 0.9,
};

export const IOS_MODAL_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
};

export const IOS_PILL_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
};

export const IOS_TAP = { scale: 0.96 };
export const IOS_CARD_HOVER = { y: -3 };
