"use client";

import { StepCompletedPanel } from "@/components/shared/step-completed-panel";

export function RuleCreatedPanel() {
  return (
    <StepCompletedPanel
      currentStep={3}
      title="Eligibility rule created"
      description="All setup steps are complete. The rule will be evaluated when the product is offered."
    />
  );
}
