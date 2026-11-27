export const PAK_EASE = [0.22, 1, 0.36, 1] as const;

export const PAK_SPRINGS = {
  snappy: { type: "spring", stiffness: 320, damping: 28 } as const,
  gentle: { type: "spring", stiffness: 240, damping: 26 } as const,
  progress: { stiffness: 280, damping: 32, restDelta: 0.001 } as const,
};

export const PAK_SCROLL_VIEWPORT = {
  once: true,
  amount: 0.08,
} as const;

export const PAK_STAGGER = {
  fast: 0.06,
  normal: 0.08,
} as const;
