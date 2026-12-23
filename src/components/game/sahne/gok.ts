/** Which lamp shines on the posters. */
export function vakit(dakika: number): "gece" | "alaca" | "gunduz" {
  if (dakika >= 440 && dakika < 1095) return "gunduz";
  if (dakika >= 340 && dakika < 1200) return "alaca";
  return "gece";
}
