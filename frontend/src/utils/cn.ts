/**
 * Utilitaire pour combiner des classes CSS conditionnellement.
 * Alternative légère à clsx/classnames.
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
