// Wspólne ustawienia ruchu
const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
export const reducedMotion = () => mq.matches;
export const onReducedMotionChange = (fn) => mq.addEventListener?.('change', fn);
