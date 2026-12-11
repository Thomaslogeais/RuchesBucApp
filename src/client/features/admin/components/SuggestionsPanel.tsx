import { deleteSuggestion, type AdminSuggestion } from '@/services/adminService';
import { dangerButtonClass, Panel, type RunAction } from './adminUi';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Paris' });

/** Idées envoyées depuis l'espace adhérents, de la plus récente à la plus ancienne. */
export function SuggestionsPanel({ suggestions, run }: { suggestions: AdminSuggestion[]; run: RunAction }) {
  return (
    <Panel
      title={`Boîte à idées (${String(suggestions.length)})`}
      description="Idées envoyées par les adhérents depuis leur espace. Elles ne sont visibles que dans l’administration."
    >
      {suggestions.length === 0 ? (
        <p className="text-sm text-ink-soft">Aucune idée pour l’instant.</p>
      ) : (
        <ul className="divide-y divide-ink/10">
          {suggestions.map((idea) => (
            <li key={idea.id} className="flex flex-wrap items-start gap-x-5 gap-y-2 py-4">
              <div className="min-w-[14rem] flex-1">
                <p className="text-xs text-ink-soft">
                  {formatDate(idea.created_at)} · {idea.author ?? 'Anonyme'}
                </p>
                <p className="mt-1 whitespace-pre-line text-ink">{idea.message}</p>
              </div>
              <button
                type="button"
                className={dangerButtonClass}
                onClick={() => {
                  if (window.confirm('Supprimer cette idée ?')) void run(() => deleteSuggestion(idea.id), 'Idée supprimée.');
                }}
              >
                Supprimer
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
