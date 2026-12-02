export const COUNT_DURATION = 1.1;
export const STAGGER_DELAY = 0.05;
export const LIST_STAGGER_DELAY = 0.04;
export const FRAME_DELAY = 0.15;
export const ENTRANCE_OFFSET = 14;
export function entranceGroup(reduced: boolean, list = false) {
  return {
    hidden: {},
    visible: {
      transition: {
        delayChildren: reduced ? 0 : FRAME_DELAY,
        staggerChildren: reduced ? 0 : list ? LIST_STAGGER_DELAY : STAGGER_DELAY,
      },
    },
  };
}
export function entranceItem(reduced: boolean) {
  return {
    hidden: { opacity: reduced ? 1 : 0, y: reduced ? 0 : ENTRANCE_OFFSET },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduced ? 0 : 0.35, ease: "easeOut" as const },
    },
  };
}
