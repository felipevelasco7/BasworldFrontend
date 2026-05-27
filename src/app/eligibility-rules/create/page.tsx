import { CreateEligibilityRuleForm } from "./_components/create-eligibility-rule-form";
import { FormSteps } from "@/components/shared/form-steps";

export default function CreateEligibilityRulePage() {
  return (
    <>
      {/* Sidebar overlay */}
      <div className="fixed inset-y-0 left-0 z-40 hidden w-(--sw) bg-black/40 md:block" />
      {/* Top bar overlay */}
      <div className="fixed left-0 right-0 top-0 z-40 h-(--th) bg-black/40 md:left-(--sw)" />

      {/* Page content */}
      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-[22px] font-bold leading-tight tracking-[-0.44px] text-foreground">
            Eligibility Rules
          </h1>
          <p className="mt-1.5 text-[13px] text-muted-foreground">
            Define conditions that determine when a product applies for a vehicle or sales context.
          </p>
        </div>

        <div className="flex flex-col gap-2 lg:flex-row lg:items-start">
          <div className="lg:order-2">
            <FormSteps currentStep={3} />
          </div>
          <div className="min-w-0 flex-1 lg:order-1">
            <CreateEligibilityRuleForm />
          </div>
        </div>
      </div>
    </>
  );
}
