import { useState, type FormEvent } from 'react';
import { createFaq, deleteFaq, moveFaq, updateFaq, type AdminFaqInput } from '@/services/adminService';
import type { FaqItem } from '@/services/faqService';
import { dangerButtonClass, Field, inputClass, linkButtonClass, Panel, primaryButtonClass, type RunAction } from './adminUi';

/** Questions fréquentes de la page « Nous rejoindre » : publiées dès l'enregistrement, dans l'ordre de la liste. */
export function FaqPanel({ faq, run }: { faq: FaqItem[]; run: RunAction }) {
  const [editing, setEditing] = useState<FaqItem | null>(null);
  const [formKey, setFormKey] = useState(0);

  const close = () => {
    setEditing(null);
    setFormKey((key) => key + 1);
  };

  return (
    <div className="space-y-6">
      <Panel
        title={editing ? 'Modifier la question' : 'Ajouter une question'}
        description="Les questions s’affichent sur la page « Nous rejoindre » dès l’enregistrement."
      >
        <FaqForm
          key={`${String(editing?.id ?? 'new')}-${String(formKey)}`}
          initial={editing}
          onCancel={editing ? close : undefined}
          onSubmit={async (values) => {
            const ok = editing
              ? await run(() => updateFaq(editing.id, values), 'Question modifiée.')
              : await run(() => createFaq(values), 'Question ajoutée en bas de la liste.');
            if (ok) close();
          }}
        />
      </Panel>

      <Panel title={`Questions fréquentes (${String(faq.length)})`} description="Dans l’ordre d’affichage sur le site.">
        {faq.length === 0 ? (
          <p className="text-sm text-ink-soft">Aucune question pour l’instant.</p>
        ) : (
          <ol className="divide-y divide-ink/10">
            {faq.map((item, index) => (
              <li key={item.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
                <div className="min-w-[14rem] flex-1">
                  <p className="font-medium text-ink">{item.question}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{item.answer}</p>
                </div>
                <button
                  type="button"
                  className={linkButtonClass}
                  disabled={index === 0}
                  aria-label={`Monter « ${item.question} »`}
                  onClick={() => { void run(() => moveFaq(item.id, 'up'), ''); }}
                >
                  ↑ Monter
                </button>
                <button
                  type="button"
                  className={linkButtonClass}
                  disabled={index === faq.length - 1}
                  aria-label={`Descendre « ${item.question} »`}
                  onClick={() => { void run(() => moveFaq(item.id, 'down'), ''); }}
                >
                  ↓ Descendre
                </button>
                <button
                  type="button"
                  className={linkButtonClass}
                  onClick={() => {
                    setEditing(item);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Modifier
                </button>
                <button
                  type="button"
                  className={dangerButtonClass}
                  onClick={() => {
                    if (window.confirm(`Supprimer la question « ${item.question} » ?`)) {
                      void run(() => deleteFaq(item.id), 'Question supprimée.').then((ok) => {
                        if (ok && editing?.id === item.id) close();
                      });
                    }
                  }}
                >
                  Supprimer
                </button>
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </div>
  );
}

function FaqForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial: FaqItem | null;
  onSubmit: (values: AdminFaqInput) => Promise<void>;
  onCancel?: () => void;
}) {
  const [question, setQuestion] = useState(initial?.question ?? '');
  const [answer, setAnswer] = useState(initial?.answer ?? '');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    await onSubmit({ question: question.trim(), answer: answer.trim() });
    setSending(false);
  };

  return (
    <form onSubmit={(event) => { void handleSubmit(event); }} className="grid gap-4">
      <Field label="Question">
        <input required minLength={3} maxLength={300} value={question} onChange={(e) => { setQuestion(e.target.value); }} className={inputClass} />
      </Field>
      <Field label="Réponse">
        <textarea required rows={4} maxLength={3000} value={answer} onChange={(e) => { setAnswer(e.target.value); }} className={inputClass} />
      </Field>
      <div className="flex items-center gap-4">
        <button type="submit" disabled={sending || question.trim().length < 3 || !answer.trim()} className={primaryButtonClass}>
          {sending ? 'Enregistrement…' : 'Enregistrer'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={linkButtonClass}>
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}
