import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { UserProvider } from '@/lib/contexts/user-context';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { DashboardNav } from '@/components/layout/dashboard-nav';
import { GlobalModals } from '@/components/layout/global-modals';
import { SessionTracker } from '@/components/features/profile/session-tracker';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect('/login');
  }
  
  return (
    <UserProvider user={user}>
      <SessionTracker />
      <div className="min-h-screen bg-[#F9FAFB] dark:bg-gray-900">
        <DashboardHeader />
        <DashboardNav />
        <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 lg:py-8">
          {children}
        </main>
        <GlobalModals />
      </div>
    </UserProvider>
  );
}
