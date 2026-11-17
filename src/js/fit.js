// Wspólne dopasowanie kadru modelu 3D (używane przez bottle3d.js i animację wysunięcia w viewer.js).
export const MODEL_H = 2.04; // wysokość flakonu z zakrętką (jednostki sceny)
export const MODEL_RATIO = 494 / 913; // szerokość / wysokość (jak wycinek zdjęcia)
export const FOV = 30;

// ułamek wysokości płótna zajmowany przez flakon w widoku startowym
export function fitFraction(aspect) {
  return Math.min(0.64, (0.62 * aspect) / MODEL_RATIO);
}
export function fitDistance(aspect) {
  return MODEL_H / (fitFraction(aspect) * 2 * Math.tan((FOV / 2) * Math.PI / 180));
}
