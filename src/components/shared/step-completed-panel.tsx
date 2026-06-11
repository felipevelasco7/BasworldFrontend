"use client";

/**
 * StepCompletedPanel
 *
 * Post-create success screen for multi-step entity setup (Product → Availability → Rules).
 * Shows a progress tracker and clickable action cards for the next setup steps.
 *
 * Props:
 *   currentStep              — step just completed (1 = product created, 2 = availability set)
 *                              Steps up to and including currentStep show as "Completed".
 *                              currentStep + 1 is the next active action card.
 *   title                    — PageHeader title (e.g. "Product Created")
 *   description              — PageHeader subtitle
 *   productId                — when provided, appended as ?productId=X to the availability href
 *   onConfigureAvailability  — when provided, called instead of router.push for the
 *                              "Configure Availability" card; used for inline flows where
 *                              the create page manages its own stage state
 *
 * Card states:
 *   "active"     — currentStep + 1; clickable, shows "Not configured" badge
 *   "configured" — step < currentStep + 1; shows "Configured" badge, not clickable
 *   "locked"     — step > currentStep + 1; disabled with lock icon
 *
 * Usage (inline flow — no route change):
 *   <StepCompletedPanel
 *     currentStep={1}
 *     title="Product Created"
 *     description="Your product has been saved."
 *     productId={createdProductId}
 *     onConfigureAvailability={() => setStage({ step: "configuringAvailability", productId })}
 *   />
 *
 * Used by:
 *   - src/app/products/create/_components/product-created-panel.tsx
 *   - src/app/availability/create/_components/availability-configured-panel.tsx
 */

import { useRouter } from "next/navigation";
import { Check, ChevronRight, Lock, CalendarDays, Settings2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { cn } from "@/lib/utils";

const SETUP_STEPS = [
  { step: 1, label: "Product details" },
  { step: 2, label: "Availability" },
  { step: 3, label: "Rules" },
];

const ACTION_CARDS = [
  {
    forStep: 2,
    icon: CalendarDays,
    iconBg: "bg-info-subtle",
    iconColor: "text-info",
    title: "Configure Availability",
    description:
      "Assign this product to depots, set stock level pricing and offering mode (mandatory, opt-in, opt-out).",
    href: "/availability/create",
    lockedNote: "Assign to a depot first before configuring eligibility rules.",
  },
  {
    forStep: 3,
    icon: Settings2,
    iconBg: "bg-purple-subtle",
    iconColor: "text-purple-fg",
    title: "Add Eligibility Rules",
    description:
      "Define conditions that determine whether this product is applicable for a given vehicle or context.",
    href: "/eligibility-rules/create?fromFlow=true",
    lockedNote: "Assign to a depot first before configuring eligibility rules.",
  },
];

type StepCompletedPanelProps = {
  /** The step just completed: 1 = product created, 2 = availability configured */
  currentStep: number;
  title: string;
  description: string;
  /** Appended to the availability card href when present */
  productId?: number;
  /** Appended to the eligibility rules card href alongside productId when present */
  depotId?: number;
  /** If provided, called instead of router.push when clicking Configure Availability */
  onConfigureAvailability?: () => void;
};

export function StepCompletedPanel({
  currentStep,
  title,
  description,
  productId,
  depotId,
  onConfigureAvailability,
}: StepCompletedPanelProps) {
  const router = useRouter();

  function getStepStatus(step: number) {
    if (step <= currentStep) return "completed";
    if (step === currentStep + 1) return "next";
    return "pending";
  }

  function getCardState(forStep: number) {
    if (forStep < currentStep + 1) return "configured";
    if (forStep === currentStep + 1) return "active";
    return "locked";
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={title} description={description} />

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-(--shadow-sm)">
        {/* Progress tracker */}
        <div className="flex flex-col items-center gap-6 border-b border-border px-6 py-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-muted-foreground">
            Setup progress
          </p>
          <div className="flex items-center gap-4">
            {SETUP_STEPS.map((s, i) => {
              const status = getStepStatus(s.step);
              return (
                <div key={s.step} className="flex items-center gap-4">
                  <div className="flex flex-col items-center gap-2">
                    {status === "completed" ? (
                      <div className="flex size-7 items-center justify-center rounded-full bg-primary">
                        <Check size={12} strokeWidth={3} className="text-primary-foreground" />
                      </div>
                    ) : (
                      <div
                        className={cn(
                          "flex size-7 items-center justify-center rounded-full border-2 bg-card",
                          status === "next" ? "border-primary" : "border-border",
                        )}
                      >
                        <span
                          className={cn(
                            "text-[11px] font-bold",
                            status === "next" ? "text-primary" : "text-muted-foreground",
                          )}
                        >
                          {s.step}
                        </span>
                      </div>
                    )}
                    <p
                      className={cn(
                        "text-[11.5px] font-bold",
                        status === "pending" ? "text-muted-foreground" : "text-foreground",
                      )}
                    >
                      {s.label}
                    </p>
                    <p
                      className={cn(
                        "text-[11px]",
                        status === "completed"
                          ? "text-secondary-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      {status === "completed" ? "Completed" : "Not configured"}
                    </p>
                  </div>

                  {i < SETUP_STEPS.length - 1 && (
                    <div
                      className={cn(
                        "mb-8 h-0.5 w-36 shrink-0",
                        status === "completed" ? "bg-primary" : "bg-border",
                      )}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Action cards */}
        <div className="flex flex-col gap-2.5 px-6 py-5">
          {ACTION_CARDS.map(
            ({
              forStep,
              icon: Icon,
              iconBg,
              iconColor,
              title: cardTitle,
              description: cardDesc,
              href,
              lockedNote,
            }) => {
              const state = getCardState(forStep);
              const resolvedHref = (() => {
                if (forStep === 2 && productId) return `${href}?productId=${productId}`;
                if (forStep === 3) {
                  const params = new URLSearchParams({ fromFlow: "true" });
                  if (productId) params.set("productId", String(productId));
                  if (depotId) params.set("depotId", String(depotId));
                  return `${href}?${params}`;
                }
                return href;
              })();

              const handleClick = () => {
                if (state === "locked" || state === "configured") return;
                if (forStep === 2 && onConfigureAvailability) {
                  onConfigureAvailability();
                } else {
                  router.push(resolvedHref);
                }
              };

              return (
                <button
                  key={forStep}
                  type="button"
                  disabled={state === "locked"}
                  onClick={handleClick}
                  className={cn(
                    "flex w-full items-center gap-4 rounded-lg border border-border bg-card px-6 py-6 text-left transition",
                    state === "locked" && "cursor-not-allowed opacity-60",
                    state === "active" && "hover:bg-muted/50",
                    state === "configured" && "cursor-default",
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
                    <p className="text-[13.5px] font-bold text-foreground">{cardTitle}</p>
                    <p className="text-[12px] text-muted-foreground">{cardDesc}</p>
                    {state === "locked" && lockedNote && (
                      <p className="mt-1 text-[11.5px] italic text-muted-foreground">
                        {lockedNote}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-3.5">
                    {state === "configured" && <Badge variant="secondary">Configured</Badge>}
                    {state === "active" && (
                      <>
                        <Badge variant="outline">Not configured</Badge>
                        <ChevronRight size={14} className="text-muted-foreground" />
                      </>
                    )}
                    {state === "locked" && <Lock size={14} className="text-muted-foreground" />}
                  </div>
                </button>
              );
            },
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
