import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

/** Petits éléments d'interface partagés par les onglets de l'administration. */

export const inputClass =
  'w-full rounded-xl2 border border-ink/15 bg-white px-3 py-2 text-sm text-ink focus:border-honey-500';

export const primaryButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-pill bg-forest-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-forest-600 disabled:cursor-not-allowed disabled:opacity-60';

export const linkButtonClass = 'text-sm font-medium text-honey-700 underline-offset-2 hover:underline';

export const dangerButtonClass = 'text-sm font-medium text-red-700 underline-offset-2 hover:underline';

export const VISIBILITY_LABELS = {
  public: 'Public',
  members: 'Adhérents',
  draft: 'Brouillon (caché)',
} as const;

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
      {label}
      {children}
      {hint && <span className="text-xs font-normal text-ink-soft">{hint}</span>}
    </label>
  );
}

export function Panel({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-xl2 border border-ink/10 bg-white p-5 shadow-subtle sm:p-6">
      <div>
        <h2 className="font-display text-xl text-ink">{title}</h2>
        {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function StatusBadge({ tone, children }: { tone: 'ok' | 'wait' | 'muted'; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex rounded-pill px-2.5 py-0.5 text-xs font-medium',
        tone === 'ok' && 'bg-forest-50 text-forest-600',
        tone === 'wait' && 'bg-honey-50 text-honey-800',
        tone === 'muted' && 'bg-ink/5 text-ink-muted',
      )}
    >
      {children}
    </span>
  );
}

/** Bouton qui ouvre le sélecteur de fichiers. */
export function FilePickButton({
  label,
  accept,
  onPick,
  className,
}: {
  label: string;
  accept: string;
  onPick: (file: File) => void;
  className?: string;
}) {
  return (
    <label className={cn('cursor-pointer', className ?? linkButtonClass)}>
      {label}
      <input
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = ''; // permet de choisir à nouveau le même fichier
          if (file) onPick(file);
        }}
      />
    </label>
  );
}

/** Signature commune : exécute une action, affiche le résultat, recharge les données. */
export type RunAction = (action: () => Promise<unknown>, success: string) => Promise<boolean>;

export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp';
export const PDF_ACCEPT = 'application/pdf,.pdf';
export const MAX_UPLOAD_HINT =
  'JPEG, PNG ou WebP. Les photos sont réduites et leurs données de localisation effacées automatiquement avant l’envoi.';
