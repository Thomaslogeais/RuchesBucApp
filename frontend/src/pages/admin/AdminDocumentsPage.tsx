import { AdminComingSoon } from '@/components/ui/AdminComingSoon';

export function AdminDocumentsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Documents</h1>
      <AdminComingSoon
        sectionName="Gestion des documents"
        description="Mettez en ligne et gérez les documents PDF : programme, planning, comptes-rendus, documents administratifs."
      />
    </div>
  );
}
