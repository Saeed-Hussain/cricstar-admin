import { Suspense } from "react";
import { Sidebar } from "@/components/Sidebar";
import { SeasonSelector } from "@/components/SeasonSelector";
import { LogoutButton } from "@/components/LogoutButton";
import { getSeasons } from "@/lib/data";

// This whole section reads live, admin-only data on every request (and the
// middleware already gates access behind the PIN session), so there's no
// benefit to static generation — force dynamic rendering for all pages here.
export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const seasons = await getSeasons();

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 px-5 md:px-8 h-16 border-b border-border-subtle bg-base/80 backdrop-blur">
          <div className="md:hidden flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-pitch" />
            <span className="font-display font-semibold">CricStar</span>
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <Suspense fallback={<div className="w-56 h-9" />}>
              <SeasonSelector seasons={seasons} />
            </Suspense>
            <LogoutButton />
          </div>
        </header>
        <main className="flex-1 px-5 md:px-8 py-6 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
