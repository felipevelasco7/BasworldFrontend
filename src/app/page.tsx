"use client";

import Link from "next/link";
import {
  CalendarDays,
  CirclePlus,
  FolderPlus,
  Package,
  Plus,
  Sparkles,
  Warehouse,
} from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
    href: "/eligibility-rules/create",
    label: "Create Eligibility Rule",
    section: "Eligibility Rules",
    icon: CirclePlus,
    iconClassName: "bg-purple-100 text-purple-700",
  },
  {
    href: "/depots",
    label: "Create Depot",
    section: "Depots",
    icon: Package,
    iconClassName: "bg-red-100 text-red-700",
  },
  {
    href: "/depots",
    label: "Create Country",
    section: "Countries",
    icon: CalendarDays,
    iconClassName: "bg-amber-100 text-amber-700",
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
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Dashboard"
        description="Use the quick actions below to jump to common tasks. The attention feed and deeper dashboard insights will be added in a future update."
        actions={
          <div className="mt-1 inline-flex h-7.75 items-center gap-2 rounded-lg border border-border bg-card px-3 text-[12px] text-muted-foreground shadow-(--shadow-sm)">
            <CalendarDays size={13} />
            <span>{todayLabel}</span>
          </div>
        }
      />

      <section>
        <Card className="gap-0 py-0 shadow-(--shadow-sm)">
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-[16px] font-bold">Quick Actions</CardTitle>
            <CardDescription className="text-[12.5px]">
              Jump straight into the main setup flows used across catalogue and operations.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 px-5 py-4 md:grid-cols-2 xl:grid-cols-3">
            {QUICK_ACTIONS.map((action) => (
              <Button
                key={action.label}
                asChild
                variant="outline"
                className="h-auto min-h-[84px] justify-start rounded-xl px-4 py-3 text-left"
              >
                <Link href={action.href}>
                  <div
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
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
              </Button>
            ))}
          </CardContent>
        </Card>
      </section>

      <section>
        <Card className="gap-0 py-0 shadow-(--shadow-sm)">
          <CardHeader className="border-b border-border px-5 py-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle className="text-[16px] font-bold">Needs Attention</CardTitle>
                <CardDescription className="text-[12.5px]">
                  This section is reserved for operational alerts and follow-up work.
                </CardDescription>
              </div>
              <Badge variant="outline" className="gap-1.5 px-2.5">
                <Sparkles size={12} />
                Planned
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="px-5 py-10 text-center">
            <div className="mx-auto flex max-w-md flex-col items-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                <Sparkles size={16} />
              </div>
              <p className="mt-3 text-[13px] font-semibold text-foreground">
                This feature is still loading in.
              </p>
              <p className="mt-1 text-[12px] text-muted-foreground">
                The dashboard will later include shared alerts, action items, and operational
                follow-up directly in this panel.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
