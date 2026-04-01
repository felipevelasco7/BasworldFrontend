import { Bell } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

interface AppHeaderProps {
  className?: string;
}

export function AppHeader({ className }: AppHeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-10 flex h-(--th) shrink-0 items-center justify-end gap-3 bg-sidebar border-b border-sidebar-border px-7",
        className,
      )}
    >
      {/* Mobile-only sidebar sheet trigger */}
      <SidebarTrigger className="mr-auto text-white md:hidden" />

      {/* User profile */}
      <div className="flex items-center gap-2.5">
        {/* Avatar circle with initials - this will also be changed when we add roles */}
        <div className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-full bg-primary">
          <span className="text-[11px] font-bold leading-none text-white">TP</span>
        </div>
        {/* Name + role - we will change this when we add roles*/}
        <div className="flex flex-col">
          <span className="text-[12.5px] font-medium leading-tight text-white">Tomas Pittens</span>
          <span className="text-[10.5px] leading-tight text-white/65">Admin</span>
        </div>
      </div>

      {/* Notification bell — green circle, white icon, red dot indicator - we will make this interactive later*/}
      <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary">
        <Bell size={15} className="text-white" strokeWidth={2} />
        <span
          aria-hidden
          className="absolute right-0 top-0 h-1.5 w-1.5 rounded-full bg-destructive"
        />
      </div>
    </header>
  );
}
