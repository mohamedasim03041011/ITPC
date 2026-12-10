import { redirect } from 'next/navigation';
import AuthForm from '@/components/AuthForm';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Portal Login | Integrated Team Pest Control'
};

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect('/admin');

  return (
    <main className="auth-section">
      <AuthForm />
    </main>
  );
}
