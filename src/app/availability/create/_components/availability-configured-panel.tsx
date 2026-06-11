"use client";

import { StepCompletedPanel } from "@/components/shared/step-completed-panel";

interface AvailabilityConfiguredPanelProps {
  productId?: number;
  depotId?: number;
}

export function AvailabilityConfiguredPanel({
  productId,
  depotId,
}: AvailabilityConfiguredPanelProps) {
  return (
    <StepCompletedPanel
      currentStep={2}
      title="Availability configured"
      description="Availability has been saved. Optionally add eligibility rules to control when this product applies."
      productId={productId}
      depotId={depotId}
    />
  );
}
