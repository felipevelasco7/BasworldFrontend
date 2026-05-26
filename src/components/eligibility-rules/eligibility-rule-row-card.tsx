"use client";

import { EligibilityRule, LOGICAL_OPERATOR_LABELS } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PenLine, Power, Plus } from "lucide-react";

interface EligibilityRuleRowCardProps {
  rule: EligibilityRule;
  isSelected?: boolean;
  onClick?: () => void;
  onEdit?: () => void;
  onToggleStatus?: () => void;
  onAddCondition?: () => void;
}

export function EligibilityRuleRowCard({
  rule,
  isSelected = false,
  onClick,
  onEdit,
  onToggleStatus,
  onAddCondition,
}: EligibilityRuleRowCardProps) {
  const statusColor = rule.active
    ? "bg-green-50 text-green-700 border-green-200"
    : "bg-red-50 text-red-700 border-red-200";

  const operatorColor =
    rule.logicalOperator === "AND"
      ? "bg-blue-100 text-blue-700 border-none"
      : "bg-purple-100 text-purple-700 border-none";

  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-4 rounded-lg border-2 px-5 py-4 transition-all ${
        isSelected
          ? "border-blue-300 bg-blue-50"
          : "border-slate-200 bg-white hover:border-slate-300"
      } ${onClick ? "cursor-pointer" : ""}`}
    >
      {/* Product & Depot */}
      <div className="flex-1">
        <p className="font-medium text-slate-900">{rule.productName}</p>
        <p className="text-sm text-slate-600">{rule.depotName}</p>
      </div>

      {/* Conditions Count */}
      <div className="text-center">
        <p className="text-xs text-slate-600">Conditions</p>
        <p className="font-semibold text-slate-900">{rule.conditions.length}</p>
      </div>

      {/* Operator */}
      <Badge className={`${operatorColor} font-mono`}>
        {LOGICAL_OPERATOR_LABELS[rule.logicalOperator]}
      </Badge>

      {/* Status */}
      <Badge className={`${statusColor} border`}>{rule.active ? "Active" : "Inactive"}</Badge>

      {/* Rule ID */}
      <div className="text-right min-w-20">
        <p className="font-mono text-xs text-slate-600">RUL-{String(rule.id).padStart(3, "0")}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1.5">
        <Button
          size="sm"
          variant="ghost"
          onClick={(e) => {
            e.stopPropagation();
            onEdit?.();
          }}
          title="Edit rule"
          className="h-8 w-8 p-0"
        >
          <PenLine size={16} />
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={(e) => {
            e.stopPropagation();
            onToggleStatus?.();
          }}
          title={rule.active ? "Deactivate" : "Activate"}
          className="h-8 w-8 p-0"
        >
          <Power size={16} />
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={(e) => {
            e.stopPropagation();
            onAddCondition?.();
          }}
          title="Add condition"
          className="h-8 w-8 p-0"
        >
          <Plus size={16} />
        </Button>
      </div>
    </div>
  );
}
