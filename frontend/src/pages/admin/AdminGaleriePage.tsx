import { AdminComingSoon } from '@/components/ui/AdminComingSoon';

export function AdminGaleriePage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Galerie photos</h1>
      <AdminComingSoon
        sectionName="Gestion de la galerie"
        description="Uploadez, organisez et supprimez les photos du rucher et des activités de l'association."
      />
    </div>
  );
}
