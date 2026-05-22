"use client";

import { StepCompletedPanel } from "@/components/shared/step-completed-panel";

export function AvailabilityConfiguredPanel() {
  return (
    <StepCompletedPanel
      currentStep={2}
      title="Availability configured"
      description="Availability has been saved. Optionally add eligibility rules to control when this product applies."
    />
  );
}
