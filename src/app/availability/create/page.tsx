"use client";

import { Suspense, useState } from "react";
import { CreateAvailabilityForm } from "@/app/availability/create/_components/create-availability-form";
import { AvailabilityConfiguredPanel } from "@/app/availability/create/_components/availability-configured-panel";
import { CreateFormLayout } from "@/components/shared/create-form-layout";

export default function CreateAvailabilityPage() {
  const [showSuccess, setShowSuccess] = useState(false);

  if (showSuccess) {
    return (
      <>
        <div className="fixed inset-y-0 left-0 z-40 hidden w-(--sw) bg-black/40 md:block" />
        <div className="fixed left-0 right-0 top-0 z-40 h-(--th) bg-black/40 md:left-(--sw)" />
        <AvailabilityConfiguredPanel />
      </>
    );
  }

  return (
    <CreateFormLayout
      title="Availability"
      description="Assign to depots, set price, set stock and offering mode."
      currentStep={2}
    >
      <Suspense>
        <CreateAvailabilityForm onSuccess={() => setShowSuccess(true)} />
      </Suspense>
    </CreateFormLayout>
  );
}
