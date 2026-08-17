import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get('admin_auth');
  
  // Protect all /admin routes (except login)
  if (authCookie?.value !== 'authenticated') {
    redirect('/admin/login');
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--background)' }}>
      <aside style={{ width: '250px', background: 'var(--surface)', borderRight: '1px solid var(--border)', padding: '2rem' }}>
        <h2 style={{ marginBottom: '2rem', color: 'var(--primary)' }}>Owner Panel</h2>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Link href="/admin" style={{ padding: '0.5rem', borderRadius: 'var(--radius)', background: 'rgba(59, 130, 246, 0.1)' }}>
            Leads
          </Link>
          <Link href="/admin/config" style={{ padding: '0.5rem', borderRadius: 'var(--radius)', background: 'rgba(59, 130, 246, 0.1)' }}>
            Configuration
          </Link>
          <a href="/" target="_blank" style={{ padding: '0.5rem', marginTop: 'auto', borderTop: '1px solid var(--border)' }}>
            View Public Estimator ↗
          </a>
        </nav>
      </aside>
      <main style={{ flex: 1, padding: '3rem', overflowY: 'auto' }}>
        {children}
      </main>
    </div>
  );
}
