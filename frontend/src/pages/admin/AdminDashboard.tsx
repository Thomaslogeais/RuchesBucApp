import { Link } from 'react-router-dom';
import { Newspaper, Calendar, Images, FileText, Users, ArrowRight } from 'lucide-react';
import { ASSOCIATION_INFO } from '@/data/association';

const ADMIN_CARDS = [
  {
    to: '/admin/actualites',
    icon: <Newspaper size={24} />,
    label: 'Actualités',
    desc: 'Gérer les articles et annonces',
    color: 'bg-blue-50 text-blue-700',
  },
  {
    to: '/admin/evenements',
    icon: <Calendar size={24} />,
    label: 'Événements',
    desc: 'Calendrier des activités',
    color: 'bg-green-50 text-green-700',
  },
  {
    to: '/admin/galerie',
    icon: <Images size={24} />,
    label: 'Galerie',
    desc: 'Photos du rucher',
    color: 'bg-purple-50 text-purple-700',
  },
  {
    to: '/admin/documents',
    icon: <FileText size={24} />,
    label: 'Documents',
    desc: 'Ressources et PDF',
    color: 'bg-orange-50 text-orange-700',
  },
  {
    to: '/admin/bureau',
    icon: <Users size={24} />,
    label: 'Membres du bureau',
    desc: 'Équipe dirigeante',
    color: 'bg-amber-50 text-amber-700',
  },
] as const;

export function AdminDashboard() {
  return (
    <div>
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-gray-500 mt-1">
          Bienvenue dans l'interface d'administration de{' '}
          <strong>{ASSOCIATION_INFO.name}</strong>.
        </p>
      </div>

      {/* Rappel phase 1 */}
      <div className="mb-8 rounded-lg border border-amber-200 bg-amber-50 p-4">
        <h2 className="font-semibold text-amber-900 mb-1">⚠️ Phase 1 — Interface en développement</h2>
        <p className="text-sm text-amber-800">
          Cette interface est en cours de développement. Les données ne sont pas encore persistées
          (pas de base de données connectée). La gestion complète sera disponible lors de la Phase 2
          avec le backend FastAPI.
        </p>
      </div>

      {/* Sections */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ADMIN_CARDS.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="group flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5
                       shadow-sm hover:border-amber-300 hover:shadow-md transition-all duration-200"
          >
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${card.color}`}>
              {card.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900">{card.label}</p>
              <p className="text-sm text-gray-500 truncate">{card.desc}</p>
            </div>
            <ArrowRight
              size={18}
              className="text-gray-300 group-hover:text-amber-600 transition-colors shrink-0"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>

      {/* Lien vers le site */}
      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-4 flex items-center justify-between">
        <div>
          <p className="font-medium text-gray-700">Voir le site public</p>
          <p className="text-sm text-gray-500">Ouvrir le site dans un nouvel onglet</p>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary text-sm"
        >
          Ouvrir
        </a>
      </div>
    </div>
  );
}
