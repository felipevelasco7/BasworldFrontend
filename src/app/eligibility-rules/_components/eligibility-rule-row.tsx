"use client";

import type { EligibilityRule } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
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
import { cn } from "@/lib/utils";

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
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-border border-l-4",
        rule.active ? "border-l-primary" : "border-l-status-draft",
      )}
    >
      {/* Header */}
      <div
        onClick={onClick}
        className={cn(
          "bg-card p-3 border-b border-border",
          onClick && "cursor-pointer hover:bg-muted/50",
        )}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-[15px] font-semibold text-foreground">{rule.productName}</h3>
            <div className="mt-0.5 flex items-center gap-2 text-[12px] text-muted-foreground">
              <span>{rule.depotName}</span>
              <span>·</span>
              <span className="font-mono">RUL-{String(rule.id).padStart(3, "0")}</span>
            </div>
          </div>
          <Badge
            variant={rule.active ? "secondary" : "outline"}
            className={rule.active ? "" : "border-none bg-status-draft-subtle text-status-draft"}
          >
            {rule.active ? "Active" : "Draft"}
          </Badge>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-3 bg-muted/30 px-3 py-2">
        <span className="ml-1 text-[11px] text-muted-foreground">
          {rule.conditions.length} condition{rule.conditions.length !== 1 ? "s" : ""}
        </span>
        <div className="flex flex-1 flex-wrap items-center gap-1.5">
          {rule.conditions.map((condition, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <Badge variant="outline" className="py-0.5 text-[11px]">
                {condition.value}
              </Badge>
              {idx < rule.conditions.length - 1 && (
                <span className="text-[11px] font-semibold text-muted-foreground">
                  {rule.logicalOperator}
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onAddCondition?.();
            }}
            title="Add condition"
            className="h-7 w-7 p-0"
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
            className="h-7 w-7 p-0"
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
            className="h-7 w-7 p-0"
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
                className="h-7 w-7 p-0 text-destructive"
              >
                <Trash2 size={14} />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent size="sm">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete rule?</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete {rule.productName}? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={() => onDelete?.()}>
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
