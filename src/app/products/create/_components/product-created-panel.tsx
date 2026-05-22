"use client";

import { StepCompletedPanel } from "@/components/shared/step-completed-panel";

export function ProductCreatedPanel({
  productId,
  onConfigureAvailability,
}: {
  productId?: number;
  onConfigureAvailability?: () => void;
}) {
  return (
    <StepCompletedPanel
      currentStep={1}
      title="Product created"
      description="Complete the setup by configuring availability, pricing, and eligibility rules."
      productId={productId}
      onConfigureAvailability={onConfigureAvailability}
    />
  );
}
