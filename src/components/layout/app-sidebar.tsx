"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  CircleDollarSign,
  Globe,
  Layers,
  LayoutDashboard,
  Package,
  ShieldCheck,
  Warehouse,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

type BadgeVariant = "default" | "alert";

type NavItem = {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  badgeVariant?: BadgeVariant;
};

type NavSection = {
  label: string;
  items: NavItem[];
};

const nav: NavSection[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/", icon: LayoutDashboard }],
  },
  {
    label: "Catalogue",
    items: [
      { label: "Products", href: "/products", icon: Package, badge: "284" },
      { label: "Categories", href: "/categories", icon: Layers, badge: "32" },
    ],
  },
  {
    label: "Operations",
    items: [
      {
        label: "Availability",
        href: "/availability",
        icon: CalendarDays,
        badge: "3",
        badgeVariant: "alert",
      },
      { label: "Pricing", href: "/pricing", icon: CircleDollarSign },
      {
        label: "Eligibility Rules",
        href: "/eligibility-rules",
        icon: ShieldCheck,
        badge: "2",
        badgeVariant: "alert",
      },
    ],
  },
  {
    label: "Setup",
    items: [
      { label: "Depots", href: "/depots", icon: Warehouse, badge: "12" },
      { label: "Countries", href: "/countries", icon: Globe, badge: "24" },
    ],
  },
];

// White-pill badge for count items and red-fill badge for alert items.

function NavBadge({ count, variant = "default" }: { count: string; variant?: BadgeVariant }) {
  if (variant === "alert") {
    return (
      <span className="ml-auto min-w-4.5 rounded-full bg-destructive px-1.75 py-px text-center text-[10px] font-semibold leading-4 text-white">
        {count}
      </span>
    );
  }
  return (
    <span className="ml-auto min-w-4.5 rounded-full bg-white/12 px-1.75 py-px text-center text-[10px] font-semibold leading-4 text-white/55">
      {count}
    </span>
  );
}

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="offcanvas" className="border-r-0! border-sidebar-border">
      {/* Brand header — height matches topbar via --th token */}
      <SidebarHeader className="h-(--th) flex-row items-center gap-0 border-b border-sidebar-border p-0 px-4">
        <Link href="/">
          <Image
            src="/Full-BAS-World-Logo.avif"
            alt="BAS World"
            width={140}
            height={32}
            priority
            className="h-auto w-auto brightness-0 invert"
          />
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {nav.map((section) => (
          <SidebarGroup key={section.label} className="px-2.5 pb-2 pt-3.75">
            {/* Section label — 9.5px semibold from Figma */}
            <SidebarGroupLabel className="h-auto px-0 pb-1 text-[9.5px] font-semibold uppercase tracking-wider">
              {section.label}
            </SidebarGroupLabel>

            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + "/");

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        className="relative h-9 px-2.5"
                      >
                        <Link href={item.href}>
                          {/* Active left indicator bar  */}
                          {isActive && (
                            <span
                              aria-hidden
                              className="pointer-events-none absolute left-0 top-1/2 h-4 w-0.75 -translate-y-1/2 rounded-r-[3px] bg-primary"
                            />
                          )}
                          <item.icon />
                          <span>{item.label}</span>
                          {item.badge && (
                            <NavBadge count={item.badge} variant={item.badgeVariant} />
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
