"use client";

import Link from "next/link";
import {
  Banknote,
  CalendarDays,
  FolderPlus,
  Package,
  Plus,
  ShieldAlert,
  Warehouse,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const QUICK_ACTIONS = [
  {
    href: "/products/create",
    label: "Create Product",
    section: "Products",
    icon: Plus,
    iconClassName: "bg-secondary text-secondary-foreground",
  },
  {
    href: "/categories",
    label: "Create Category",
    section: "Categories",
    icon: FolderPlus,
    iconClassName: "bg-muted text-muted-foreground",
  },
  {
    href: "/availability/create",
    label: "Assign to Depot",
    section: "Availability",
    icon: Warehouse,
    iconClassName: "bg-blue-100 text-blue-700",
  },
  {
    href: "/products",
    label: "Manage Pricing",
    section: "Pricing",
    icon: Banknote,
    iconClassName: "bg-amber-100 text-amber-700",
  },
  {
    href: "/categories",
    label: "Create Rule",
    section: "Eligibility Rules",
    icon: ShieldAlert,
    iconClassName: "bg-purple-100 text-purple-700",
  },
  {
    href: "/depots/create",
    label: "Add Depot Location",
    section: "Depots",
    icon: Package,
    iconClassName: "bg-red-100 text-red-700",
  },
] as const;

function formatLongDate(value: Date) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(value);
}

export default function HomePage() {
  const todayLabel = formatLongDate(new Date());

  return (
    <div className="flex flex-col gap-7">
      <section className="rounded-lg bg-background">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-[31px] font-bold leading-tight text-foreground">Welcome back</h1>
            <p className="mt-2 max-w-3xl text-[13px] text-muted-foreground">
              Use the quick actions below to jump to a common task. Additional dashboard features
              will be developed in a future update.
            </p>
          </div>

          <div className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-border bg-card px-3 text-[12px] text-muted-foreground shadow-(--shadow-sm)">
            <CalendarDays size={13} />
            <span>{todayLabel}</span>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[14px] font-bold text-foreground">Quick Actions</h2>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="flex min-h-[76px] items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-(--shadow-sm) transition-colors hover:bg-muted/30"
            >
              <div
                className={cn(
                  "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                  action.iconClassName,
                )}
              >
                <action.icon size={14} />
              </div>

              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-foreground">{action.label}</p>
                <p className="mt-0.5 text-[11.5px] text-muted-foreground">{action.section}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[14px] font-bold text-foreground">Needs Attention</h2>
        </div>

        <Card className="gap-0 py-0 shadow-(--shadow-sm)">
          <CardContent className="px-4 py-10 text-center">
            <p className="text-[13px] font-semibold text-foreground">This feature is loading.</p>
            <p className="mt-1 text-[12px] text-muted-foreground">
              The attention feed is planned for a future update.
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
