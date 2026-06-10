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

export interface EligibilityRuleFilterOptions {
  logicalOperators: LogicalOperator[];
  conditionTypes: ConditionType[];
  vehicleTypes: VehicleType[];
}
