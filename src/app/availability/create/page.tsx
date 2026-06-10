"use client";

import { Suspense } from "react";
import { useRouter } from "next/navigation";
import { CreateAvailabilityForm } from "@/app/availability/create/_components/create-availability-form";
import { CreateFormLayout } from "@/components/shared/create-form-layout";

export default function CreateAvailabilityPage() {
  const router = useRouter();

  return (
    <CreateFormLayout
      title="Availability"
      description="Assign to depots, set price, set stock and offering mode."
    >
      <Suspense>
        <CreateAvailabilityForm onSuccess={() => router.push("/availability")} />

      </Suspense>
    </CreateFormLayout>
  );
}
