import { useFaq } from '@/hooks/useFaq';
import { FaqQuestion } from './FaqQuestion';

/** Liste des questions fréquentes, gérées dans l'administration (onglet « Questions fréquentes »). */
export function FaqList() {
  const { faq, isLoading, error } = useFaq();

  if (isLoading) return <p className="mt-10 text-sm text-ink-soft">Chargement des questions…</p>;
  if (error) return <p className="mt-10 text-sm text-ink-soft">{error}</p>;
  if (faq.length === 0) return <p className="mt-10 text-sm text-ink-soft">Aucune question pour l’instant.</p>;

  return (
    <div className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
      {faq.map((item) => (
        <FaqQuestion key={item.id} item={item} />
      ))}
    </div>
  );
}
