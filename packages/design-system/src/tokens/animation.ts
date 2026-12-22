export const durations = {
  instant: 0,
  fast: 150,
  normal: 250,
  slow: 350,
  slower: 500,
} as const;

export const easings = {
  linear: 'linear',
  easeIn: 'ease-in',
  easeOut: 'ease-out',
  easeInOut: 'ease-in-out',
  spring: 'spring',
} as const;

export const animations = {
  fadeIn: { duration: durations.normal, easing: easings.easeOut },
  fadeOut: { duration: durations.fast, easing: easings.easeIn },
  slideUp: { duration: durations.slow, easing: easings.easeOut },
  slideDown: { duration: durations.slow, easing: easings.easeIn },
  scaleIn: { duration: durations.normal, easing: easings.easeOut },
  scaleOut: { duration: durations.fast, easing: easings.easeIn },
  pulse: { duration: durations.slower * 2, easing: easings.easeInOut },
} as const;

export type Durations = typeof durations;
export type Easings = typeof easings;
export type Animations = typeof animations;