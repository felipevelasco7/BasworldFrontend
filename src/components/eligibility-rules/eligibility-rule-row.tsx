"use client";

import type { EligibilityRule } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { getEligibilityRules, getEligibilityRuleById, deleteEligibilityRule, activateEligibilityRule, deactivateEligibilityRule } from "@/lib/api/eligibility-rules";
import { Button } from "@/components/ui/button";
import { PenLine, Power, Plus, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface EligibilityRuleRowProps {
  rule: EligibilityRule;
  onClick?: () => void;
  onEdit?: () => void;
  onToggleStatus?: () => void;
  onAddCondition?: () => void;
  onDelete?: () => void;
}

export function EligibilityRuleRow({
  rule,
  onClick,
  onEdit,
  onToggleStatus,
  onAddCondition,
  onDelete,
}: EligibilityRuleRowProps) {
  const statusColor = rule.active
    ? "border-l-green-500 bg-green-50"
    : "border-l-orange-500 bg-orange-50";
  const statusBadge = rule.active ? "secondary" : "outline";

  return (
    <div
      className={`border-l-4 rounded-lg border border-border overflow-hidden transition-all ${statusColor}`}
    >
      {/* Top section - White background */}
      <div
        onClick={onClick}
        className={`bg-white p-3 border-b border-border ${onClick ? "cursor-pointer hover:bg-slate-50" : ""}`}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-[15px] font-semibold text-foreground">{rule.productName}</h3>
            <div className="flex items-center gap-2 mt-0.5 text-[12px] text-muted-foreground">
              <span>{rule.depotName}</span>
              <span>·</span>
              <span className="font-mono">RUL-{String(rule.id).padStart(3, "0")}</span>
            </div>
          </div>
          <Badge variant={statusBadge as any}>{rule.active ? "● Active" : "● Draft"}</Badge>
        </div>
      </div>

      {/* Bottom section - Colored background with conditions and actions */}
      <div className="px-3 py-2 flex items-center justify-between gap-3">
        {/* Conditions on left */}
        <div className="flex-1 flex flex-wrap items-center gap-1.5">
          {rule.conditions.map((condition, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <Badge variant="outline" className="bg-white/70 text-slate-700 text-[11px] py-0.5">
                {condition.value}
              </Badge>
              {idx < rule.conditions.length - 1 && (
                <span className="text-[11px] font-semibold text-slate-600">
                  {rule.logicalOperator}
                </span>
              )}
            </div>
          ))}
          <span className="text-[11px] text-slate-600 ml-1">
            {rule.conditions.length} condition{rule.conditions.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Actions on right */}
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onAddCondition?.();
            }}
            title="Add condition"
            className="h-7 w-7 p-0 hover:bg-white/50"
          >
            <Plus size={14} />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.();
            }}
            title="Edit rule"
            className="h-7 w-7 p-0 hover:bg-white/50"
          >
            <PenLine size={14} />
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onToggleStatus?.();
            }}
            title={rule.active ? "Deactivate" : "Activate"}
            className="h-7 w-7 p-0 hover:bg-white/50"
          >
            <Power size={14} />
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                onClick={(e) => e.stopPropagation()}
                title="Delete rule"
                className="h-7 w-7 p-0 hover:bg-white/50 text-destructive"
              >
                <Trash2 size={14} />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Eligibility Rule?</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete {rule.productName}? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => onDelete?.()}
                  className="bg-destructive hover:bg-destructive/90"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
}