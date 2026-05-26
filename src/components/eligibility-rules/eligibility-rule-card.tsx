"use client";

import { EligibilityRule, LOGICAL_OPERATOR_LABELS, CONDITION_TYPE_LABELS } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit2, Trash2, CheckCircle, Circle } from "lucide-react";

interface EligibilityRuleCardProps {
  rule: EligibilityRule;
  isSelected?: boolean;
  onSelect?: () => void;
  onEdit?: (rule: EligibilityRule) => void;
  onDelete?: (rule: EligibilityRule) => void;
  onToggleStatus?: (rule: EligibilityRule) => void;
}

export function EligibilityRuleCard({
  rule,
  isSelected = false,
  onSelect,
  onEdit,
  onDelete,
  onToggleStatus,
}: EligibilityRuleCardProps) {
  const getStatusColor = (active: boolean) => {
    return active
      ? {
          bg: "bg-green-50",
          border: "border-green-200",
          dot: "bg-green-600",
          text: "text-green-700",
        }
      : { bg: "bg-red-50", border: "border-red-200", dot: "bg-red-600", text: "text-red-700" };
  };

  const getOperatorColor = (operator: string) => {
    return operator === "AND"
      ? { bg: "bg-blue-50", text: "text-blue-600" }
      : { bg: "bg-purple-50", text: "text-purple-600" };
  };

  const statusColor = getStatusColor(rule.active);
  const operatorColor = getOperatorColor(rule.logicalOperator);

  return (
    <div
      onClick={onSelect}
      className={`relative overflow-hidden rounded-xl border-2 shadow-sm transition-all hover:shadow-md ${
        isSelected
          ? "border-blue-300 bg-blue-50"
          : "border-slate-200 bg-white hover:border-slate-300"
      } ${onSelect ? "cursor-pointer" : ""}`}
    >
      {/* Header Section */}
      <div className="border-b border-slate-200 px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="text-base font-bold text-slate-900">{rule.productName}</h3>
            </div>
            <p className="text-sm text-slate-600">
              {rule.depotName} · {rule.productName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-slate-100 text-slate-700 font-mono text-xs">
              RUL-{String(rule.id).padStart(3, "0")}
            </Badge>
            <Badge className={`${statusColor.bg} ${statusColor.text} border-0 font-bold text-xs`}>
              <span className={`inline-block w-1.5 h-1.5 rounded-full ${statusColor.dot} mr-1.5`} />
              {rule.active ? "Active" : "Inactive"}
            </Badge>
          </div>
        </div>
      </div>

      {/* Offering Mode Section */}
      <div className="px-5 py-3 border-b border-slate-200 bg-slate-50">
        <p className="text-xs text-slate-600 italic">
          Logical Operator: {LOGICAL_OPERATOR_LABELS[rule.logicalOperator]}
        </p>
      </div>

      {/* Conditions Section */}
      <div className="px-5 py-4 space-y-3">
        <div className="space-y-2">
          {rule.conditions.map((condition, index) => (
            <div key={index} className="flex items-center gap-2">
              {index > 0 && (
                <div
                  className={`${operatorColor.bg} ${operatorColor.text} rounded px-2 py-1 text-xs font-bold mb-2`}
                >
                  {LOGICAL_OPERATOR_LABELS[rule.logicalOperator]}
                </div>
              )}
              <div className="bg-slate-50 border border-slate-200 rounded px-3 py-2 flex-1">
                <p className="font-mono text-sm text-slate-900">
                  <span className="text-slate-600">
                    {CONDITION_TYPE_LABELS[condition.conditionType]}
                  </span>
                  {" = "}
                  <span className="font-bold text-green-600">{condition.value}</span>
                </p>
                {condition.description && (
                  <p className="text-xs text-slate-600 italic mt-1">{condition.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Section */}
      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3">
        <p className="text-xs text-slate-600">
          {rule.conditions.length} condition{rule.conditions.length !== 1 ? "s" : ""}
        </p>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.(rule);
            }}
            className="h-6 px-2 text-xs border-slate-300"
          >
            <Edit2 className="w-3 h-3 mr-1" />
            Edit
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              onToggleStatus?.(rule);
            }}
            className="h-6 px-2 text-xs border-slate-300"
          >
            {rule.active ? (
              <>
                <Circle className="w-3 h-3 mr-1" />
                Deactivate
              </>
            ) : (
              <>
                <CheckCircle className="w-3 h-3 mr-1" />
                Activate
              </>
            )}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.(rule);
            }}
            className="h-6 px-2 text-xs border-slate-300 text-red-600 hover:text-red-700"
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}
