import { CreateFormLayout } from "@/components/shared/create-form-layout";
import { CreateEligibilityRuleForm } from "./_components/create-eligibility-rule-form";

export default function CreateEligibilityRulePage() {
  return (
    <CreateFormLayout
      title="Add Eligibility Rule"
      description="Define conditions that determine when a product applies for a vehicle or sales context."
      currentStep={3}
    >
      <CreateEligibilityRuleForm />
    </CreateFormLayout>
  );
}
