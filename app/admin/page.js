import AdminDashboard from '@/components/AdminDashboard';
import AuthForm from '@/components/AuthForm';
import { getCurrentUser } from '@/lib/auth';
import {
  getContactSubmissions,
  getSiteContent,
  getAllServices,
  getAllSolutions,
  getAllValues,
  getTrustItems,
  getClientLogos
} from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin CMS Dashboard | Integrated Team Pest Control'
};

export default async function AdminPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'admin') {
    return (
      <main className="auth-section">
        <AuthForm isAdminGate={true} currentUser={user} />
      </main>
    );
  }

  const [
    initialSubmissions,
    initialContent,
    initialServices,
    initialSolutions,
    initialValues,
    initialTrustItems,
    initialLogos
  ] = await Promise.all([
    getContactSubmissions(user),
    getSiteContent(),
    getAllServices(),
    getAllSolutions(),
    getAllValues(),
    getTrustItems(),
    getClientLogos()
  ]);

  return (
    <main>
      <AdminDashboard
        user={user}
        initialContent={initialContent}
        initialServices={initialServices}
        initialSolutions={initialSolutions}
        initialValues={initialValues}
        initialTrustItems={initialTrustItems}
        initialLogos={initialLogos}
        initialSubmissions={initialSubmissions}
      />
    </main>
  );
}
