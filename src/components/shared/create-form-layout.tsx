/**
 * CreateFormLayout
 *
 * Full-page shell for multi-step create flows.
 * Renders a PageHeader, dimming overlays over the sidebar and top bar,
 * and a two-column layout: form on the left, FormSteps sidebar on the right.
 *
 * Props:
 *   title       — PageHeader title, e.g. "Create Product"
 *   description — PageHeader subtitle
 *   currentStep — passed through to FormSteps to highlight the active step (1–3)
 *   children    — the create form component
 *
 * Usage:
 *   <CreateFormLayout title="Create Product" description="..." currentStep={1}>
 *     <CreateProductForm onSuccess={...} />
 *   </CreateFormLayout>
 *
 * Used by:
 *   - src/app/products/create/page.tsx  (stage="form")
 *   - src/app/availability/create/page.tsx
 */
import { FormSteps } from "@/components/shared/form-steps";
import { PageHeader } from "@/components/shared/page-header";
import { cn } from "@/lib/utils";

type CreateFormLayoutProps = {
  title: string;
  description: string;
  /** When provided, renders the FormSteps sidebar. Omit for standalone (non-flow) create pages. */
  currentStep?: number;
  children: React.ReactNode;
};

export function CreateFormLayout({
  title,
  description,
  currentStep,
  children,
}: CreateFormLayoutProps) {
  return (
    <>
      {/* Sidebar overlay */}
      <div className="fixed inset-y-0 left-0 z-40 hidden w-(--sw) bg-black/40 md:block" />
      {/* Top bar overlay */}
      <div className="fixed left-0 right-0 top-0 z-40 h-(--th) bg-black/40 md:left-(--sw)" />

      <div className="flex flex-col gap-8">
        <PageHeader title={title} description={description} />

        <div
          className={cn(
            "flex flex-col gap-2",
            currentStep !== undefined && "lg:flex-row lg:items-start",
          )}
        >
          {currentStep !== undefined && (
            <div className="lg:order-2">
              <FormSteps currentStep={currentStep} />
            </div>
          )}
          <div className="min-w-0 flex-1 lg:order-1">{children}</div>
        </div>
      </div>
    </>
  );
}
