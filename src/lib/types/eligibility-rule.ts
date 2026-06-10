import type { OfferingMode } from "./product";

export type VehicleType =
  | "LIGHT_COMMERCIAL_VEHICLE"
  | "TRUCK"
  | "TRACTORHEAD"
  | "TRAILER"
  | "CONSTRUCTION_EQUIPMENT";

export type ConditionType = "VEHICLE_TYPE" | "BRAND" | "SUPPLIER" | "COUNTRY";

export type LogicalOperator = "AND" | "OR";

export interface RuleCondition {
  id: number;
  conditionType: ConditionType;
  value: string;
  description?: string;
}

export interface EligibilityRule {
  id: number;
  productId: number;
  productName: string;
  depotId: number;
  depotName: string;
  logicalOperator: LogicalOperator;
  offeringMode?: OfferingMode;
  conditions: RuleCondition[];
  description?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEligibilityRuleInput {
  productId: number;
  depotId: number;
  logicalOperator: LogicalOperator;
  offeringMode?: OfferingMode;
  conditions: CreateRuleConditionInput[];
  description?: string;
  active: boolean;
}

export interface CreateRuleConditionInput {
  conditionType: ConditionType;
  value: string;
  description?: string;
}

export interface UpdateEligibilityRuleInput {
  productId: number;
  depotId: number;
  logicalOperator: LogicalOperator;
  offeringMode?: OfferingMode;
  conditions: CreateRuleConditionInput[];
  description?: string;
  active: boolean;
}

// Label mappings for UI display
export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  LIGHT_COMMERCIAL_VEHICLE: "Light Commercial Vehicle",
  TRUCK: "Truck",
  TRACTORHEAD: "Tractorhead",
  TRAILER: "Trailer",
  CONSTRUCTION_EQUIPMENT: "Construction Equipment",
};

export const VEHICLE_TYPE_REVERSE_MAP: Record<string, VehicleType> = {
  "Light Commercial Vehicle": "LIGHT_COMMERCIAL_VEHICLE",
  Truck: "TRUCK",
  Tractorhead: "TRACTORHEAD",
  Trailer: "TRAILER",
  "Construction Equipment": "CONSTRUCTION_EQUIPMENT",
};

export const CONDITION_TYPE_LABELS: Record<ConditionType, string> = {
  VEHICLE_TYPE: "Vehicle Type",
  BRAND: "Brand",
  SUPPLIER: "Supplier",
  COUNTRY: "Country",
};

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

export interface EligibilityRuleFilterOptions {
  logicalOperators: LogicalOperator[];
  conditionTypes: ConditionType[];
  vehicleTypes: VehicleType[];
}
