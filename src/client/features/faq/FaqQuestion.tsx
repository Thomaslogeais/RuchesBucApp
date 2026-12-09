import type { FaqItem } from '@/services/faqService';

/** Une question fréquente, dépliable au clic ou au clavier (élément natif <details>). */
export function FaqQuestion({ item }: { item: FaqItem }) {
  return (
    <details className="group py-5">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg text-ink">
        {item.question}
        <span className="text-honey-600 transition-transform duration-250 group-open:rotate-45" aria-hidden="true">
          +
        </span>
      </summary>
      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-muted">{item.answer}</p>
    </details>
  );
}
