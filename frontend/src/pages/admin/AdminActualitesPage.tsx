import { AdminComingSoon } from '@/components/ui/AdminComingSoon';

export function AdminActualitesPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Actualités</h1>
      <AdminComingSoon
        sectionName="Gestion des actualités"
        description="Créez, modifiez et publiez des articles et annonces pour la page Actualités du site."
      />
    </div>
  );
}
