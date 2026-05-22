import { CreateProductForm } from "./_components/create-product-form";
import { FormSteps } from "@/components/shared/form-steps";
import { PageHeader } from "@/components/shared/page-header";

export default function CreateProductPage() {
  return (
    <>
      {/*
        Targeted dim overlays — cover only the sidebar and top bar using
        the layout tokens --sw (sidebar width) and --th (topbar height).
        Only the exit path via Cancel remains available.
      */}
      {/* Sidebar overlay — md+: sidebar is visible in layout from md breakpoint */}
      <div className="fixed inset-y-0 left-0 z-40 hidden w-(--sw) bg-black/40 md:block" />
      {/* Top bar overlay — mobile: full width (blocks hamburger);
          md+: starts after the sidebar to align with the sidebar overlay */}
      <div className="fixed left-0 right-0 top-0 z-40 h-(--th) bg-black/40 md:left-(--sw)" />

      {/* Page content — unaffected by the overlays, sits in the normal main area */}
      <div className="flex flex-col gap-8">
        <PageHeader
          title="Create Product"
          description="Define the product identity. Availability, pricing, and rules are configured in the next step."
        />

        <div className="flex flex-col gap-2 lg:flex-row lg:items-start">
          <div className="lg:order-2">
            <FormSteps currentStep={1} />
          </div>
          <div className="min-w-0 flex-1 lg:order-1">
            <CreateProductForm />
          </div>
        </div>
      </div>
    </>
  );
}
