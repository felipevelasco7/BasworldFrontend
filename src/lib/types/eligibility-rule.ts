import type { OfferingMode } from "./product";

export type LogicalOperator = "AND" | "OR";

export interface RuleConditionOptionDTO {
  id: number;
  ruleConditionId: number;
  conditionDisplayName: string;
  value: string;
  displayName: string;
}

export interface RuleConditionDTO {
  id: number;
  displayName: string;
  options: RuleConditionOptionDTO[];
}

export interface EligibilityRule {
  id: number;
  productId: number;
  productName: string;
  depotId: number;
  depotName: string;
  logicalOperator: LogicalOperator;
  withinGroupLogicalOperator: "OR";
  offeringMode: OfferingMode;
  selectedOptions: RuleConditionOptionDTO[];
  description?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEligibilityRuleInput {
  productId: number;
  depotId: number;
  logicalOperator: LogicalOperator;
  offeringMode: OfferingMode;
  selectedOptionIds: number[];
  description?: string;
  active: boolean;
}

export interface UpdateEligibilityRuleInput {
  productId: number;
  depotId: number;
  logicalOperator: LogicalOperator;
  offeringMode: OfferingMode;
  selectedOptionIds: number[];
  description?: string;
  active: boolean;
}

export const LOGICAL_OPERATOR_LABELS: Record<LogicalOperator, string> = {
  AND: "AND",
  OR: "OR",
};

export const RULE_STATUS_OPTIONS = [
  {
    value: "ACTIVE" as const,
    label: "Active",
    selectedClassName: "border-primary bg-secondary text-secondary-foreground",
  },
  {
    value: "DRAFT" as const,
    label: "Draft",
    selectedClassName: "border-status-draft bg-status-draft-subtle text-status-draft",
    indicatorClassName: "data-checked:border-status-draft data-checked:bg-status-draft",
  },
];

export const LOGICAL_OPERATOR_OPTIONS = [
  {
    value: "AND" as LogicalOperator,
    label: "AND",
    selectedClassName: "border-info-border bg-info-subtle text-info",
    indicatorClassName: "data-checked:border-info data-checked:bg-info",
  },
  {
    value: "OR" as LogicalOperator,
    label: "OR",
    selectedClassName: "border-status-draft bg-status-draft-subtle text-status-draft",
    indicatorClassName: "data-checked:border-status-draft data-checked:bg-status-draft",
  },
];

export const OFFERING_MODE_OPTIONS = [
  {
    value: "MANDATORY" as OfferingMode,
    label: "Mandatory",
    selectedClassName: "border-badge-mandatory-fg bg-badge-mandatory-bg text-badge-mandatory-fg",
    indicatorClassName: "data-checked:border-badge-mandatory-fg data-checked:bg-badge-mandatory-fg",
  },
  {
    value: "OPT_IN" as OfferingMode,
    label: "Opt-in",
    selectedClassName: "border-badge-opt-in-fg bg-badge-opt-in-bg text-badge-opt-in-fg",
    indicatorClassName: "data-checked:border-badge-opt-in-fg data-checked:bg-badge-opt-in-fg",
  },
  {
    value: "OPT_OUT" as OfferingMode,
    label: "Opt-out",
    selectedClassName: "border-badge-opt-out-fg bg-badge-opt-out-bg text-badge-opt-out-fg",
    indicatorClassName: "data-checked:border-badge-opt-out-fg data-checked:bg-badge-opt-out-fg",
  },
];
