import { useState, type FormEvent } from 'react';
import { Container } from '@/components/ui/Container';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { sendSuggestion } from '@/services/memberService';

type Status = { kind: 'idle' | 'sending' | 'sent' } | { kind: 'error'; message: string };

/** Boîte à idées : les idées sont lues par l'administration, jamais affichées aux autres adhérents. */
export function MemberIdeasPage() {
  const [message, setMessage] = useState('');
  const [author, setAuthor] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status.kind === 'sending') return;
    setStatus({ kind: 'sending' });
    try {
      await sendSuggestion({ message: message.trim(), author: author.trim() });
      setMessage('');
      setAuthor('');
      setStatus({ kind: 'sent' });
    } catch (error) {
      setStatus({ kind: 'error', message: error instanceof Error ? error.message : 'L’envoi a échoué. Réessayez.' });
    }
  };

  return (
    <Container className="py-10 sm:py-14">
      <section aria-labelledby="ideas-heading" className="mx-auto max-w-2xl rounded-xl2 border border-ink/10 bg-white p-6 sm:p-8">
        <h2 id="ideas-heading" className="font-display text-xl text-ink">
          Boîte à idées
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          Une suggestion, une envie d’atelier, une remarque ? Écrivez-la ici : elle sera transmise au bureau de
          l’association. Seuls les administrateurs peuvent la lire.
        </p>
        <form
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
          className="mt-6 grid gap-5"
        >
          <Textarea
            label="Votre idée"
            required
            minLength={3}
            maxLength={2000}
            rows={6}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (status.kind !== 'sending') setStatus({ kind: 'idle' });
            }}
          />
          <Input
            label="Votre nom (facultatif)"
            hint="Laissez vide pour rester anonyme."
            maxLength={100}
            autoComplete="name"
            value={author}
            onChange={(e) => {
              setAuthor(e.target.value);
            }}
          />
          <div>
            <Button type="submit" disabled={status.kind === 'sending' || message.trim().length < 3}>
              {status.kind === 'sending' ? 'Envoi…' : 'Envoyer mon idée'}
            </Button>
          </div>
          {status.kind === 'sent' && (
            <p role="status" className="rounded-xl2 bg-forest-50 px-4 py-3 text-sm text-forest-600">
              Merci ! Votre idée a bien été transmise.
            </p>
          )}
          {status.kind === 'error' && (
            <p role="alert" className="rounded-xl2 bg-red-50 px-4 py-3 text-sm text-red-800">
              {status.message}
            </p>
          )}
        </form>
      </section>
    </Container>
  );
}
