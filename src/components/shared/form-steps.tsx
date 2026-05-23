/**
 * FormSteps
 *
 * Sidebar "What happens next" card shown alongside create forms.
 * Displays the three setup steps (Product details → Availability → Eligibility Rules)
 * with the current step highlighted in primary color.
 *
 * Props:
 *   currentStep — 1-based index of the active step; highlights that step's number bubble
 *
 * Usage:
 *   <FormSteps currentStep={1} />
 *
 * Note: rendered via CreateFormLayout, not used directly in page components.
 *
 * Used by:
 *   - src/components/shared/create-form-layout.tsx
 */
import { InfoIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const SETUP_STEPS = [
  {
    step: 1,
    title: "Product details",
    desc: "Define name, type and category.",
  },
  {
    step: 2,
    title: "Availability",
    desc: "Assign to depots, set stock and offering mode.",
  },
  {
    step: 3,
    title: "Eligibility Rules",
    desc: "Define conditions for when the product applies.",
  },
];

type FormStepsProps = {
  currentStep: number;
};

export function FormSteps({ currentStep }: FormStepsProps) {
  return (
    <div className="flex w-full flex-col gap-2 lg:w-95 lg:shrink-0">
      <Card className="py-0 shadow-(--shadow-sm)">
        <CardContent className="p-5">
          <p className="text-[12.5px] font-bold text-foreground">What happens next</p>
          <div className="mt-4">
            {SETUP_STEPS.map((item, i) => (
              <div
                key={item.step}
                className={cn(
                  "flex gap-3 py-3",
                  i < SETUP_STEPS.length - 1 && "border-b border-(--border-soft)",
                )}
              >
                <div
                  className={cn(
                    "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                    item.step === currentStep
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-background text-muted-foreground",
                  )}
                >
                  {item.step}
                </div>
                <div>
                  <p className="text-[12.5px] font-bold text-foreground">{item.title}</p>
                  <p className="mt-0.5 text-[11.5px] text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Info note */}
      <div className="flex gap-2.5 rounded-lg border border-info-border bg-info-subtle p-3.5 text-[12px] leading-[1.5] text-info-fg">
        <InfoIcon size={14} className="mt-px shrink-0 text-info" />
        <p>
          Each step creates data in its own table. Availability, pricing, and rules are always
          configured after the product exists.
        </p>
      </div>
    </div>
  );
}
