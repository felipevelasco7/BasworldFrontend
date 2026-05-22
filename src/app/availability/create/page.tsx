import { CreateAvailabilityForm } from "@/app/availability/create/_components/create-availability-form";
import { CreateFormLayout } from "@/components/shared/create-form-layout";

export default function CreateAvailabilityPage() {
  return (
    <CreateFormLayout
      title="Availability"
      description="Assign to depots, set price, set stock and offering mode."
      currentStep={2}
    >
      <CreateAvailabilityForm />
    </CreateFormLayout>
  );
}
