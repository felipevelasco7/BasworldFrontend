"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CreateFormLayout } from "@/components/shared/create-form-layout";
import { CreateEligibilityRuleForm } from "./_components/create-eligibility-rule-form";
import { RuleCreatedPanel } from "./_components/rule-created-panel";

function CreateEligibilityRulePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromFlow = searchParams.get("fromFlow") === "true";
  const prefilledProductId = searchParams.get("productId")
    ? Number(searchParams.get("productId"))
    : undefined;
  const prefilledDepotId = searchParams.get("depotId")
    ? Number(searchParams.get("depotId"))
    : undefined;

  const [showSuccess, setShowSuccess] = useState(false);

  if (showSuccess && fromFlow) {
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
      currentStep={fromFlow ? 3 : undefined}
    >
      <CreateEligibilityRuleForm
        prefilledProductId={prefilledProductId}
        prefilledDepotId={prefilledDepotId}
        onSuccess={() => {
          if (fromFlow) {
            setShowSuccess(true);
          } else {
            router.push("/eligibility-rules");
          }
        }}
      />
    </CreateFormLayout>
  );
}

export default function CreateEligibilityRulePage() {
  return (
    <Suspense>
      <CreateEligibilityRulePageContent />
    </Suspense>
  );
}
