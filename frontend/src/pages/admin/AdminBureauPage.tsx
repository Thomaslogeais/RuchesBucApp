import { AdminComingSoon } from '@/components/ui/AdminComingSoon';

export function AdminBureauPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Membres du bureau</h1>
      <AdminComingSoon
        sectionName="Gestion des membres du bureau"
        description="Gérez la liste des membres du bureau de l'association : rôles, noms, photos et ordre d'affichage."
      />
    </div>
  );
}
