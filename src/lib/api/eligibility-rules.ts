import type {
  EligibilityRule,
  CreateEligibilityRuleInput,
  UpdateEligibilityRuleInput,
  RuleConditionDTO,
} from "@/lib/types";
import { apiUrl, handleResponse } from "./utils";

const HEADERS = { "Content-Type": "application/json" };

export async function getEligibilityRules(): Promise<EligibilityRule[]> {
  const res = await fetch(apiUrl("/eligibility-rules"), { headers: HEADERS, cache: "no-store" });
  return handleResponse<EligibilityRule[]>(res, "Failed to fetch eligibility rules");
}

export async function getEligibilityRuleById(id: number): Promise<EligibilityRule> {
  const res = await fetch(apiUrl(`/eligibility-rules/${id}`), {
    headers: HEADERS,
    cache: "no-store",
  });
  return handleResponse<EligibilityRule>(res, `Failed to fetch eligibility rule ${id}`);
}

export async function getEligibilityRulesByProduct(productId: number): Promise<EligibilityRule[]> {
  const res = await fetch(apiUrl(`/eligibility-rules?productId=${productId}`), {
    headers: HEADERS,
    cache: "no-store",
  });
  return handleResponse<EligibilityRule[]>(res, "Failed to fetch eligibility rules");
}

export async function getEligibilityRulesByDepot(depotId: number): Promise<EligibilityRule[]> {
  const res = await fetch(apiUrl(`/eligibility-rules?depotId=${depotId}`), {
    headers: HEADERS,
    cache: "no-store",
  });
  return handleResponse<EligibilityRule[]>(res, "Failed to fetch eligibility rules");
}

export async function getEligibilityRulesByProductAndDepot(
  productId: number,
  depotId: number,
): Promise<EligibilityRule[]> {
  const res = await fetch(apiUrl(`/eligibility-rules?productId=${productId}&depotId=${depotId}`), {
    headers: HEADERS,
    cache: "no-store",
  });
  return handleResponse<EligibilityRule[]>(res, "Failed to fetch eligibility rules");
}

export async function getRuleConditions(): Promise<RuleConditionDTO[]> {
  const res = await fetch(apiUrl("/rule-conditions"), { headers: HEADERS, cache: "no-store" });
  return handleResponse<RuleConditionDTO[]>(res, "Failed to fetch rule conditions");
}

export async function createEligibilityRule(
  rule: CreateEligibilityRuleInput,
): Promise<EligibilityRule> {
  const res = await fetch(apiUrl("/eligibility-rules"), {
    method: "POST",
    headers: HEADERS,
    body: JSON.stringify(rule),
  });
  return handleResponse<EligibilityRule>(res, "Failed to create eligibility rule");
}

export async function updateEligibilityRule(
  id: number,
  rule: UpdateEligibilityRuleInput,
): Promise<EligibilityRule> {
  const res = await fetch(apiUrl(`/eligibility-rules/${id}`), {
    method: "PUT",
    headers: HEADERS,
    body: JSON.stringify(rule),
  });
  return handleResponse<EligibilityRule>(res, "Failed to update eligibility rule");
}

export async function deleteEligibilityRule(id: number): Promise<void> {
  const res = await fetch(apiUrl(`/eligibility-rules/${id}`), {
    method: "DELETE",
    headers: HEADERS,
  });
  return handleResponse<void>(res, "Failed to delete eligibility rule");
}
