"use client";

import { useState } from "react";
import { CreateProductForm } from "./_components/create-product-form";
import { ProductCreatedPanel } from "./_components/product-created-panel";
import { AvailabilityConfiguredPanel } from "@/app/availability/create/_components/availability-configured-panel";
import { CreateAvailabilityForm } from "@/app/availability/create/_components/create-availability-form";
import { CreateFormLayout } from "@/components/shared/create-form-layout";

type Stage =
  | { step: "form" }
  | { step: "productCreated"; productId: number }
  | { step: "configuringAvailability"; productId: number }
  | { step: "availabilityConfigured"; productId: number; depotId: number };

export default function CreateProductPage() {
  const [stage, setStage] = useState<Stage>({ step: "form" });

  if (stage.step === "productCreated") {
    return (
      <>
        <div className="fixed inset-y-0 left-0 z-40 hidden w-(--sw) bg-black/40 md:block" />
        <div className="fixed left-0 right-0 top-0 z-40 h-(--th) bg-black/40 md:left-(--sw)" />
        <ProductCreatedPanel
          productId={stage.productId}
          onConfigureAvailability={() =>
            setStage({ step: "configuringAvailability", productId: stage.productId })
          }
        />
      </>
    );
  }

  if (stage.step === "configuringAvailability") {
    return (
      <CreateFormLayout
        title="Availability"
        description="Assign to depots, set price, set stock and offering mode."
        currentStep={2}
      >
        <CreateAvailabilityForm
          prefilledProductId={stage.productId}
          onSuccess={(productId, depotId) =>
            setStage({ step: "availabilityConfigured", productId, depotId })
          }
        />
      </CreateFormLayout>
    );
  }

  if (stage.step === "availabilityConfigured") {
    return (
      <>
        <div className="fixed inset-y-0 left-0 z-40 hidden w-(--sw) bg-black/40 md:block" />
        <div className="fixed left-0 right-0 top-0 z-40 h-(--th) bg-black/40 md:left-(--sw)" />
        <AvailabilityConfiguredPanel productId={stage.productId} depotId={stage.depotId} />
      </>
    );
  }

  return (
    <CreateFormLayout
      title="Create Product"
      description="Define the product identity. Availability, pricing, and rules are configured in the next step."
      currentStep={1}
    >
      <CreateProductForm
        onSuccess={(productId) => setStage({ step: "productCreated", productId })}
      />
    </CreateFormLayout>
  );
}
