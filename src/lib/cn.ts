export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

/** Shared easing for all entrance animations. */
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
