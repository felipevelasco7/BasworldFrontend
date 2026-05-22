"use client";

import { useRouter } from "next/navigation";
import { Check, CalendarDays, Settings2, ChevronRight, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { cn } from "@/lib/utils";

const STEPS = [
  { step: 1, label: "Product details", subLabel: "Completed", status: "completed" as const },
  { step: 2, label: "Availability", subLabel: "Not configured", status: "next" as const },
  { step: 3, label: "Rules", subLabel: "Not configured", status: "pending" as const },
];

const ACTION_CARDS = [
  {
    key: "availability",
    icon: CalendarDays,
    iconBg: "bg-info-subtle",
    iconColor: "text-info",
    title: "Configure Availability",
    description:
      "Assign this product to depots, set stock level pricing and offering mode (mandatory, opt-in, opt-out).",
    href: "/availability/create",
    locked: false,
    lockedNote: "",
  },
  {
    key: "rules",
    icon: Settings2,
    iconBg: "bg-purple-subtle",
    iconColor: "text-purple-fg",
    title: "Add Eligibility Rules",
    description:
      "Define conditions that determine whether this product is applicable for a given vehicle or context.",
    href: "/eligibility/create",
    locked: true,
    lockedNote: "Assign to a depot first before configuring eligibility rules.",
  },
];

export function ProductCreatedPanel({ productId }: { productId?: number }) {
  const router = useRouter();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Product created"
        description="Complete the setup by configuring availability, pricing, and eligibility rules."
      />

      {/* Setup panel */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-(--shadow-sm)">
        {/* Progress tracker */}
        <div className="flex flex-col items-center gap-6 border-b border-border px-6 py-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-muted-foreground">
            Setup progress
          </p>
          <div className="flex items-center gap-4">
            {STEPS.map((s, i) => (
              <div key={s.step} className="flex items-center gap-4">
                <div className="flex flex-col items-center gap-2">
                  {/* Circle indicator */}
                  {s.status === "completed" ? (
                    <div className="flex size-7 items-center justify-center rounded-full bg-primary">
                      <Check size={12} strokeWidth={3} className="text-primary-foreground" />
                    </div>
                  ) : (
                    <div
                      className={cn(
                        "flex size-7 items-center justify-center rounded-full border-2 bg-card",
                        s.status === "next" ? "border-primary" : "border-border",
                      )}
                    >
                      <span
                        className={cn(
                          "text-[11px] font-bold",
                          s.status === "next" ? "text-primary" : "text-muted-foreground",
                        )}
                      >
                        {s.step}
                      </span>
                    </div>
                  )}

                  {/* Step label */}
                  <p
                    className={cn(
                      "text-[11.5px] font-bold",
                      s.status === "pending" ? "text-muted-foreground" : "text-foreground",
                    )}
                  >
                    {s.label}
                  </p>

                  {/* Status sub-label */}
                  <p
                    className={cn(
                      "text-[11px]",
                      s.status === "completed"
                        ? "text-secondary-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    {s.subLabel}
                  </p>
                </div>

                {/* Connector line between steps */}
                {i < STEPS.length - 1 && (
                  <div
                    className={cn("mb-8 h-0.5 w-36 shrink-0", i === 0 ? "bg-primary" : "bg-border")}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Action cards */}
        <div className="flex flex-col gap-2.5 px-6 py-5">
          {ACTION_CARDS.map(
            ({
              key,
              icon: Icon,
              iconBg,
              iconColor,
              title,
              description,
              href,
              locked,
              lockedNote,
            }) => (
              <button
                key={key}
                type="button"
                disabled={locked}
                onClick={() => {
                  if (locked) return;
                  const url =
                    key === "availability" && productId ? `${href}?productId=${productId}` : href;
                  router.push(url);
                }}
                className={cn(
                  "flex w-full items-center gap-4 rounded-lg border border-border bg-card px-6 py-6 text-left transition",
                  locked ? "cursor-not-allowed opacity-60" : "hover:bg-muted/50",
                )}
              >
                <div
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg",
                    iconBg,
                  )}
                >
                  <Icon size={17} className={iconColor} />
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-[13.5px] font-bold text-foreground">{title}</p>
                  <p className="text-[12px] text-muted-foreground">{description}</p>
                  {locked && lockedNote && (
                    <p className="mt-1 text-[11.5px] text-muted-foreground italic">{lockedNote}</p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-3.5">
                  {locked ? (
                    <Lock size={14} className="text-muted-foreground" />
                  ) : (
                    <>
                      <Badge variant="outline">Not configured</Badge>
                      <ChevronRight size={14} className="text-muted-foreground" />
                    </>
                  )}
                </div>
              </button>
            ),
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border bg-background px-6 py-4">
          <p className="text-[12px] text-muted-foreground">
            You can complete these steps later from the operations tabs.
          </p>
          <Button
            variant="outline"
            className="h-7.75 px-4 text-[13px] font-bold text-muted-foreground"
            onClick={() => router.push("/products")}
          >
            Return to Products
          </Button>
        </div>
      </div>
    </div>
  );
}
