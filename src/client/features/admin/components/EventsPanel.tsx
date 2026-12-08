import { useState, type FormEvent } from 'react';
import { CATEGORY_LABELS } from '@/components/sections/activities/categoryLabels';
import { EventWhen } from '@/components/sections/activities/EventWhen';
import { addDays, countDays, todayIso } from '@/features/activities/eventUtils';
import {
  createEvent,
  deleteEvent,
  updateEvent,
  type AdminEvent,
  type AdminEventInput,
  type EventCategory,
  type Visibility,
} from '@/services/adminService';
import {
  dangerButtonClass,
  Field,
  inputClass,
  linkButtonClass,
  Panel,
  primaryButtonClass,
  StatusBadge,
  VISIBILITY_LABELS,
  type RunAction,
} from './adminUi';

const EMPTY: AdminEventInput = {
  title: '',
  description: '',
  start_date: '',
  end_date: null,
  start_time: null,
  end_time: null,
  day_times: [],
  location: null,
  category: 'formation',
  visibility: 'public',
};

/** Même limite que le serveur */
const MAX_EVENT_DAYS = 31;

type DayTimeInput = AdminEventInput['day_times'][number];
const NO_TIME: DayTimeInput = { start_time: null, end_time: null };

/** "samedi 12 décembre" (date AAAA-MM-JJ) */
function formatWeekdayFr(isoDate: string): string {
  const label = new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** Seuls les champs modifiables sont renvoyés : le serveur refuse tout champ en trop, comme l'identifiant. */
function toInput(event: AdminEvent): AdminEventInput {
  return {
    title: event.title,
    description: event.description,
    start_date: event.start_date,
    end_date: event.end_date,
    start_time: event.start_time,
    end_time: event.end_time,
    day_times: event.day_times,
    location: event.location,
    category: event.category,
    visibility: event.visibility,
  };
}

interface EventsPanelProps {
  events: AdminEvent[];
  run: RunAction;
}

/**
 * Planning des activités : création, modification et suppression.
 * « À venir » commence par la prochaine activité ; « Passées » par la plus récente.
 */
export function EventsPanel({ events, run }: EventsPanelProps) {
  const [editing, setEditing] = useState<AdminEvent | null>(null);
  const today = todayIso();
  // Le serveur renvoie de la plus tardive à la plus ancienne
  const upcoming = events.filter((e) => (e.end_date ?? e.start_date) >= today).reverse();
  const past = events.filter((e) => (e.end_date ?? e.start_date) < today);

  return (
    <div className="space-y-6">
      <Panel
        title={editing ? `Modifier « ${editing.title} »` : 'Ajouter une activité'}
        description="Les activités « Public » apparaissent sur la page Activités et sur l’accueil."
      >
        <EventForm
          key={editing?.id ?? 'new'}
          initial={editing ? toInput(editing) : EMPTY}
          submitLabel={editing ? 'Enregistrer les modifications' : 'Ajouter l’activité'}
          onCancel={editing ? () => { setEditing(null); } : undefined}
          onSubmit={async (values) => {
            const ok = editing
              ? await run(() => updateEvent(editing.id, values), 'Activité modifiée.')
              : await run(() => createEvent(values), `Activité « ${values.title} » ajoutée.`);
            if (ok) setEditing(null);
            return ok;
          }}
        />
      </Panel>

      <EventList title={`À venir (${String(upcoming.length)})`} events={upcoming} run={run} onEdit={setEditing} />
      <EventList title={`Passées (${String(past.length)})`} events={past} run={run} onEdit={setEditing} />
    </div>
  );
}

function EventForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial: AdminEventInput;
  submitLabel: string;
  onSubmit: (values: AdminEventInput) => Promise<boolean>;
  onCancel?: () => void;
}) {
  const [values, setValues] = useState<AdminEventInput>(initial);
  const [sending, setSending] = useState(false);
  const set = <K extends keyof AdminEventInput>(key: K, value: AdminEventInput[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const endBeforeStart = Boolean(values.end_date && values.start_date && values.end_date < values.start_date);
  const count = values.start_date && !endBeforeStart ? countDays(values.start_date, values.end_date) : 1;
  const tooLong = count > MAX_EVENT_DAYS;
  // Jour 1 : start_time / end_time ; jours suivants : day_times
  const days: DayTimeInput[] = [
    { start_time: values.start_time, end_time: values.end_time },
    ...Array.from({ length: tooLong ? 0 : count - 1 }, (_, i) => values.day_times[i] ?? NO_TIME),
  ];
  const dayProblem = (d: DayTimeInput) =>
    d.end_time && !d.start_time
      ? 'Indiquez l’heure de début avant l’heure de fin.'
      : d.start_time && d.end_time && d.end_time <= d.start_time
        ? 'L’heure de fin doit être après l’heure de début.'
        : '';
  const timeProblem =
    days.map(dayProblem).find(Boolean) ??
    (days.length > 1 && days.some((d) => d.start_time) && days.some((d) => !d.start_time)
      ? 'Indiquez l’heure de début de chaque jour.'
      : '');
  const invalid = endBeforeStart || tooLong || Boolean(timeProblem);

  const setDay = (index: number, key: keyof DayTimeInput, value: string) => {
    const time = value || null;
    if (index === 0) {
      set(key, time);
      return;
    }
    setValues((current) => {
      const next = Array.from({ length: Math.max(current.day_times.length, index) }, (_, i) => current.day_times[i] ?? NO_TIME);
      next[index - 1] = { ...(next[index - 1] ?? NO_TIME), [key]: time };
      return { ...current, day_times: next };
    });
  };
  const copyFirstDay = () => {
    set('day_times', days.slice(1).map(() => ({ start_time: values.start_time, end_time: values.end_time })));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending || invalid) return;
    setSending(true);
    const ok = await onSubmit({
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
      location: values.location?.trim() ? values.location.trim() : null,
      end_date: values.end_date || null,
      start_time: values.start_time || null,
      end_time: values.end_time || null,
      day_times: days.slice(1),
    });
    setSending(false);
    if (ok && !onCancel) setValues(EMPTY);
  };

  return (
    <form onSubmit={(event) => { void handleSubmit(event); }} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="sm:col-span-2">
        <Field label="Titre">
          <input required maxLength={200} value={values.title} onChange={(e) => { set('title', e.target.value); }} className={inputClass} />
        </Field>
      </div>
      <Field label="Type">
        <select value={values.category} onChange={(e) => { set('category', e.target.value as EventCategory); }} className={inputClass}>
          {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </Field>
      <Field label="Qui peut le voir ?">
        <select value={values.visibility} onChange={(e) => { set('visibility', e.target.value as Visibility); }} className={inputClass}>
          {Object.entries(VISIBILITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </Field>
      <Field label="Date de début">
        <input required type="date" value={values.start_date} onChange={(e) => { set('start_date', e.target.value); }} className={inputClass} />
      </Field>
      <Field label="Date de fin (facultatif)" hint="Pour une activité sur plusieurs jours.">
        <input
          type="date"
          min={values.start_date || undefined}
          value={values.end_date ?? ''}
          onChange={(e) => { set('end_date', e.target.value || null); }}
          className={inputClass}
          aria-invalid={endBeforeStart || tooLong}
        />
      </Field>
      {days.length === 1 ? (
        <>
          <Field label="Heure de début (facultatif)">
            <input type="time" value={values.start_time ?? ''} onChange={(e) => { setDay(0, 'start_time', e.target.value); }} className={inputClass} />
          </Field>
          <Field label="Heure de fin (facultatif)">
            <input
              type="time"
              value={values.end_time ?? ''}
              onChange={(e) => { setDay(0, 'end_time', e.target.value); }}
              className={inputClass}
              aria-invalid={Boolean(timeProblem)}
            />
          </Field>
        </>
      ) : (
        <fieldset className="space-y-3 rounded-xl2 border border-ink/10 p-4 sm:col-span-2 lg:col-span-4">
          <legend className="px-1 text-sm font-medium text-ink">Horaires de chaque jour (facultatif)</legend>
          <p className="text-xs text-ink-soft">
            Si vous indiquez des horaires, donnez au moins l’heure de début de chaque jour. L’heure de fin reste facultative.
          </p>
          {days.map((d, i) => {
            const dayLabel = formatWeekdayFr(addDays(values.start_date, i));
            return (
              <div key={dayLabel} className="grid items-end gap-3 sm:grid-cols-[minmax(10rem,1fr)_1fr_1fr]">
                <p className="pb-2 text-sm font-medium text-ink">{dayLabel}</p>
                <label className="flex flex-col gap-1 text-sm text-ink-muted">
                  Heure de début
                  <input
                    type="time"
                    value={d.start_time ?? ''}
                    onChange={(e) => { setDay(i, 'start_time', e.target.value); }}
                    className={inputClass}
                    aria-label={`Heure de début, ${dayLabel}`}
                    aria-invalid={Boolean(dayProblem(d)) || (Boolean(timeProblem) && !d.start_time)}
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm text-ink-muted">
                  Heure de fin
                  <input
                    type="time"
                    value={d.end_time ?? ''}
                    onChange={(e) => { setDay(i, 'end_time', e.target.value); }}
                    className={inputClass}
                    aria-label={`Heure de fin, ${dayLabel}`}
                    aria-invalid={Boolean(dayProblem(d))}
                  />
                </label>
              </div>
            );
          })}
          {values.start_time && (
            <button type="button" onClick={copyFirstDay} className={linkButtonClass}>
              Mettre les horaires du premier jour sur tous les jours
            </button>
          )}
        </fieldset>
      )}
      <div className="sm:col-span-2 lg:col-span-4">
        <Field label="Lieu (facultatif)">
          <input maxLength={200} value={values.location ?? ''} onChange={(e) => { set('location', e.target.value); }} className={inputClass} />
        </Field>
      </div>
      <div className="sm:col-span-2 lg:col-span-4">
        <Field label="Description">
          <textarea rows={3} maxLength={5000} value={values.description} onChange={(e) => { set('description', e.target.value); }} className={inputClass} />
        </Field>
      </div>
      {endBeforeStart && (
        <p role="alert" className="text-sm text-red-700 sm:col-span-2 lg:col-span-4">
          La date de fin doit être après la date de début.
        </p>
      )}
      {tooLong && (
        <p role="alert" className="text-sm text-red-700 sm:col-span-2 lg:col-span-4">
          Une activité ne peut pas durer plus de {MAX_EVENT_DAYS} jours.
        </p>
      )}
      {timeProblem && (
        <p role="alert" className="text-sm text-red-700 sm:col-span-2 lg:col-span-4">
          {timeProblem}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2 lg:col-span-4">
        <button type="submit" disabled={sending || !values.title.trim() || !values.start_date || invalid} className={primaryButtonClass}>
          {sending ? 'Enregistrement…' : submitLabel}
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

function EventList({
  title,
  events,
  run,
  onEdit,
}: {
  title: string;
  events: AdminEvent[];
  run: RunAction;
  onEdit: (event: AdminEvent) => void;
}) {
  return (
    <Panel title={title}>
      {events.length === 0 ? (
        <p className="text-sm text-ink-soft">Aucune activité.</p>
      ) : (
        <ul className="divide-y divide-ink/10">
          {events.map((event) => (
            <li key={event.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
              <div className="min-w-[12rem] flex-1">
                <p className="font-medium text-ink">{event.title}</p>
                <div className="mt-0.5 text-sm text-ink-muted">
                  <EventWhen
                    event={{
                      startDate: event.start_date,
                      endDate: event.end_date ?? undefined,
                      startTime: event.start_time ?? undefined,
                      endTime: event.end_time ?? undefined,
                      dayTimes: event.day_times.map((d) => ({
                        startTime: d.start_time ?? undefined,
                        endTime: d.end_time ?? undefined,
                      })),
                    }}
                  />
                  {event.location && <p>{event.location}</p>}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  <StatusBadge tone="muted">{CATEGORY_LABELS[event.category]}</StatusBadge>
                  {event.visibility === 'public' ? (
                    <StatusBadge tone="ok">Public</StatusBadge>
                  ) : (
                    <StatusBadge tone="wait">{VISIBILITY_LABELS[event.visibility]}</StatusBadge>
                  )}
                </div>
              </div>
              <button
                type="button"
                className={linkButtonClass}
                onClick={() => {
                  onEdit(event);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Modifier
              </button>
              <button
                type="button"
                className={dangerButtonClass}
                onClick={() => {
                  if (window.confirm(`Supprimer l’activité « ${event.title} » ?`)) void run(() => deleteEvent(event.id), 'Activité supprimée.');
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
