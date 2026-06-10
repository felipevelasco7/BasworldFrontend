"use client";

import { useState } from "react";
import { CreateFormLayout } from "@/components/shared/create-form-layout";
import { CreateEligibilityRuleForm } from "./_components/create-eligibility-rule-form";
import { RuleCreatedPanel } from "./_components/rule-created-panel";

type Stage = { step: "form" } | { step: "created" };

export default function CreateEligibilityRulePage() {
  const [stage, setStage] = useState<Stage>({ step: "form" });

  if (stage.step === "created") {
    return (
      <>
        <div className="fixed inset-y-0 left-0 z-40 hidden w-(--sw) bg-black/40 md:block" />
        <div className="fixed left-0 right-0 top-0 z-40 h-(--th) bg-black/40 md:left-(--sw)" />
        <RuleCreatedPanel />
      </>
    );
  }

  return (
    <CreateFormLayout
      title="Add Eligibility Rule"
      description="Define conditions that determine when a product applies for a vehicle or sales context."
      currentStep={3}
    >
      <CreateEligibilityRuleForm onSuccess={() => setStage({ step: "created" })} />
    </CreateFormLayout>
  );
}
