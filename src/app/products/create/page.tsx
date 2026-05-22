import { CreateProductForm } from "./_components/create-product-form";
import { CreateFormLayout } from "@/components/shared/create-form-layout";

export default function CreateProductPage() {
  return (
    <CreateFormLayout
      title="Create Product"
      description="Define the product identity. Availability, pricing, and rules are configured in the next step."
      currentStep={1}
    >
      <CreateProductForm />
    </CreateFormLayout>
  );
}
