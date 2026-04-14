import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { AppHeader } from "./app-header";
import { getSidebarStats, getCurrentUser } from "@/lib/api";

interface AppLayoutProps {
  children: React.ReactNode;
}

export async function AppLayout({ children }: AppLayoutProps) {
  // Fetch both data sources in parallel
  const [stats, user] = await Promise.all([getSidebarStats(), getCurrentUser()]);

  return (
    <SidebarProvider
      defaultOpen={true}
      className="[--sidebar-width:var(--sw)] [--sidebar-width-icon:var(--sw)] h-full overflow-hidden"
    >
      <AppSidebar stats={stats} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AppHeader user={user} />
        <main className="flex-1 overflow-y-auto bg-background p-6">{children}</main>
      </div>
    </SidebarProvider>
  );
}
