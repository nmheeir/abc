import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { SiteFooter } from '@/components/layouts/site-footer';
import { SiteHeader } from '@/components/layouts/site-header';

export default async function LobbyLayout({ children }: {children: React.ReactNode}) {
  return (
    <NuqsAdapter>
      <div className="relative flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </div>
    </NuqsAdapter>
  );
}
