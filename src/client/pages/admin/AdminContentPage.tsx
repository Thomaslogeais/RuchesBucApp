import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { CalendarDays, CircleHelp, Lightbulb, Newspaper, FileText, Images, LayoutTemplate, LogOut } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import {
  getAdminContent,
  getAdminEvents,
  getAdminFaq,
  getAdminNews,
  getAdminSession,
  getAdminSiteImages,
  getAdminSuggestions,
  logoutAdmin,
  type AdminContent,
  type AdminEvent,
  type AdminNews,
  type AdminSuggestion,
} from '@/services/adminService';
import type { SiteImageDto } from '@/services/siteImageService';
import type { FaqItem } from '@/services/faqService';
import { ApiClientError } from '@/services/api';
import { DocumentsPanel } from '@/features/admin/components/DocumentsPanel';
import { EventsPanel } from '@/features/admin/components/EventsPanel';
import { FaqPanel } from '@/features/admin/components/FaqPanel';
import { GalleryPanel } from '@/features/admin/components/GalleryPanel';
import { NewsPanel } from '@/features/admin/components/NewsPanel';
import { SiteImagesPanel } from '@/features/admin/components/SiteImagesPanel';
import { SuggestionsPanel } from '@/features/admin/components/SuggestionsPanel';
import type { RunAction } from '@/features/admin/components/adminUi';
import { cn } from '@/utils/cn';

type Tab = 'events' | 'news' | 'documents' | 'gallery' | 'site' | 'faq' | 'ideas';

const TABS: { id: Tab; label: string; icon: typeof FileText }[] = [
  { id: 'events', label: 'Activités', icon: CalendarDays },
  { id: 'news', label: 'Actualités', icon: Newspaper },
  { id: 'documents', label: 'Documents et liens', icon: FileText },
  { id: 'gallery', label: 'Galerie photos', icon: Images },
  { id: 'site', label: 'Images des pages', icon: LayoutTemplate },
  { id: 'faq', label: 'Questions fréquentes', icon: CircleHelp },
  { id: 'ideas', label: 'Boîte à idées', icon: Lightbulb },
];

interface Feedback {
  tone: 'ok' | 'error';
  text: string;
}

/**
 * Administration du contenu : activités, documents PDF, galerie photos et images des pages.
 * La protection réelle est côté serveur (cookie de session HttpOnly + jeton CSRF).
 */
export function AdminContentPage() {
  const navigate = useNavigate();
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [content, setContent] = useState<AdminContent | null>(null);
  const [siteImages, setSiteImages] = useState<SiteImageDto[]>([]);
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [news, setNews] = useState<AdminNews[]>([]);
  const [faq, setFaq] = useState<FaqItem[]>([]);
  const [suggestions, setSuggestions] = useState<AdminSuggestion[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [tab, setTab] = useState<Tab>('events');

  const reload = useCallback(async () => {
    const [nextContent, nextImages, nextEvents, nextNews, nextFaq, nextSuggestions] = await Promise.all([
      getAdminContent(),
      getAdminSiteImages(),
      getAdminEvents(),
      getAdminNews(),
      getAdminFaq(),
      getAdminSuggestions(),
    ]);
    setContent(nextContent);
    setSiteImages(nextImages);
    setEvents(nextEvents);
    setNews(nextNews);
    setFaq(nextFaq);
    setSuggestions(nextSuggestions);
  }, []);

  useEffect(() => {
    getAdminSession()
      .then(async (state) => {
        setAuthed(state.authenticated);
        if (!state.authenticated) return;
        // Un échec de chargement n'est pas une déconnexion : renvoyer vers /admin ferait une boucle
        // (la page de connexion voit la session valide et revient ici aussitôt).
        try {
          await reload();
        } catch (error) {
          if (error instanceof ApiClientError && error.status === 401) {
            setAuthed(false);
            return;
          }
          setFeedback({ tone: 'error', text: 'Le contenu n’a pas pu être chargé. Rechargez la page dans un instant.' });
        }
      })
      .catch(() => {
        setAuthed(false);
      });
  }, [reload]);

  const run: RunAction = useCallback(
    async (action, success) => {
      try {
        await action();
        if (success) setFeedback({ tone: 'ok', text: success });
        await reload();
        return true;
      } catch (error) {
        if (error instanceof ApiClientError && error.status === 401) {
          setAuthed(false); // session expirée : retour à la connexion
          return false;
        }
        setFeedback({ tone: 'error', text: error instanceof Error ? error.message : 'Action impossible.' });
        return false;
      }
    },
    [reload],
  );

  const handleLogout = async () => {
    try {
      await logoutAdmin();
    } finally {
      navigate('/admin', { replace: true });
    }
  };

  if (authed === false) return <Navigate to="/admin" replace />;

  return (
    <div className="min-h-screen bg-cream-100">
      <Header />
      <div className="border-b border-ink/10 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <h1 className="font-display text-lg font-semibold text-ink">Administration</h1>
          <button
            type="button"
            onClick={() => { void handleLogout(); }}
            className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
          >
            <LogOut size={15} aria-hidden="true" /> Se déconnecter
          </button>
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div role="tablist" aria-label="Rubriques de l’administration" className="flex flex-wrap gap-2">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              onClick={() => {
                setTab(id);
                setFeedback(null);
              }}
              className={cn(
                'inline-flex items-center gap-2 rounded-pill px-4 py-2 text-sm font-medium transition-colors',
                tab === id ? 'bg-forest-500 text-white' : 'bg-white text-ink-muted hover:text-ink',
              )}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        {feedback && (
          <p
            role={feedback.tone === 'error' ? 'alert' : 'status'}
            className={cn(
              'rounded-xl2 px-4 py-3 text-sm',
              feedback.tone === 'ok' ? 'bg-forest-50 text-forest-600' : 'bg-red-50 text-red-800',
            )}
          >
            {feedback.text}
          </p>
        )}

        {!content ? (
          <p className="text-ink-muted">Chargement…</p>
        ) : (
          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
            {tab === 'events' && <EventsPanel events={events} run={run} />}
            {tab === 'news' && <NewsPanel news={news} run={run} />}
            {tab === 'documents' && <DocumentsPanel resources={content.resources} run={run} />}
            {tab === 'gallery' && <GalleryPanel albums={content.albums} run={run} />}
            {tab === 'site' && <SiteImagesPanel images={siteImages} run={run} />}
            {tab === 'faq' && <FaqPanel faq={faq} run={run} />}
            {tab === 'ideas' && <SuggestionsPanel suggestions={suggestions} run={run} />}
          </div>
        )}
      </main>
    </div>
  );
}
