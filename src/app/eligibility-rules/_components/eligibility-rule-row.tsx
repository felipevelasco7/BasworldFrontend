"use client";

import type { EligibilityRule } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { DatatableActions } from "@/components/shared/datatable-actions";
import { cn } from "@/lib/utils";

interface EligibilityRuleRowProps {
  rule: EligibilityRule;
  onClick?: () => void;
  onEdit?: () => void;
  onDelete?: () => Promise<void>;
}

export function EligibilityRuleRow({
  rule,
  onClick,
  onEdit,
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
          {rule.selectedOptions.length} condition{rule.selectedOptions.length !== 1 ? "s" : ""}
        </span>
        <div className="flex flex-1 flex-wrap items-center gap-1.5">
          {Object.entries(
            rule.selectedOptions.reduce(
              (acc, opt) => {
                if (!acc[opt.conditionDisplayName]) acc[opt.conditionDisplayName] = [];
                acc[opt.conditionDisplayName].push(opt);
                return acc;
              },
              {} as Record<string, typeof rule.selectedOptions>,
            ),
          ).map(([groupName, opts], gIdx) => (
            <div key={groupName} className="flex items-center gap-1.5">
              {gIdx > 0 && (
                <span className="text-[11px] font-semibold text-muted-foreground">
                  {rule.logicalOperator}
                </span>
              )}
              {opts.map((opt, oIdx) => (
                <div key={opt.id} className="flex items-center gap-1.5">
                  {oIdx > 0 && (
                    <span className="text-[11px] text-muted-foreground">or</span>
                  )}
                  <Badge variant="outline" className="py-0.5 text-[11px]">
                    {opt.displayName}
                  </Badge>
                </div>
              ))}
            </div>
          ))}
        </div>

        {onDelete && (
          <DatatableActions
            itemName={rule.productName}
            onView={onClick}
            onEdit={onEdit}
            onConfirm={onDelete}
          />
        )}
      </div>
    </div>
  );
}
