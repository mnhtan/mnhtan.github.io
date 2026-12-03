export const motionTokens = {
  duration: { fast: 0.18, normal: 0.35, reveal: 0.7, curtain: 0.85 },
  easing: {
    editorial: [0.22, 1, 0.36, 1] as [number, number, number, number],
    curtain: [0.65, 0, 0.35, 1] as [number, number, number, number],
  },
  intro: { hold: 0.9, prepareLimit: 750 },
  distance: { reveal: 32, art: 14 },
  scale: { art: 1.035 },
};
