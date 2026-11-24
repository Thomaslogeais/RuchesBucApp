import { AdminComingSoon } from '@/components/ui/AdminComingSoon';

export function AdminEvenementsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Événements</h1>
      <AdminComingSoon
        sectionName="Gestion du calendrier"
        description="Ajoutez et gérez les événements, réunions, formations et sorties de l'association."
      />
    </div>
  );
}
