import { cn } from '@/utils/cn';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  /** Mot(s) du titre à mettre en valeur en doré (doit correspondre exactement à une sous-chaîne de `title`) */
  highlight?: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

/**
 * En-tête de section éditorial : eyebrow + titre (avec mot clé en doré) + description.
 */
export function SectionHeading({
  eyebrow,
  title,
  highlight,
  description,
  align = 'left',
  className,
}: SectionHeadingProps) {
  const titleParts = highlight && title.includes(highlight) ? title.split(highlight) : null;

  return (
    <div
      className={cn(
        'max-w-2xl',
        align === 'center' && 'mx-auto text-center',
        className,
      )}
    >
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h2 className="section-title">
        {titleParts ? (
          <>
            {titleParts[0]}
            <span className="text-highlight">{highlight}</span>
            {titleParts[1]}
          </>
        ) : (
          title
        )}
      </h2>
      {description && <p className="mt-4 text-base leading-relaxed text-ink-muted">{description}</p>}
    </div>
  );
}
