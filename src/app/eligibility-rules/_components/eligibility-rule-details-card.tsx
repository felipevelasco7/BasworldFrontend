"use client";

import { useState, useEffect } from "react";
import type {
  EligibilityRule,
  UpdateEligibilityRuleInput,
  LogicalOperator,
  RuleConditionDTO,
  RuleConditionOptionDTO,
  OfferingMode,
} from "@/lib/types";
import {
  LOGICAL_OPERATOR_LABELS,
  RULE_STATUS_OPTIONS,
  LOGICAL_OPERATOR_OPTIONS,
  OFFERING_MODE_OPTIONS,
} from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { RadioOptionGroup } from "@/components/shared/radio-option-group";
import { EntityCard, EntityCardRow } from "@/components/shared/entity-card";
import { toast } from "sonner";
import { updateEligibilityRule, getRuleConditions } from "@/lib/api";
import { cn } from "@/lib/utils";

const OFFERING_MODE_BADGE: Record<OfferingMode, { label: string; className: string }> = {
  MANDATORY: {
    label: "Mandatory",
    className: "border-badge-mandatory-fg bg-badge-mandatory-bg text-badge-mandatory-fg",
  },
  OPT_IN: {
    label: "Opt-in",
    className: "border-badge-opt-in-fg bg-badge-opt-in-bg text-badge-opt-in-fg",
  },
  OPT_OUT: {
    label: "Opt-out",
    className: "border-badge-opt-out-fg bg-badge-opt-out-bg text-badge-opt-out-fg",
  },
};

interface EligibilityRuleDetailsCardProps {
  rule: EligibilityRule;
  onUpdated?: () => void;
  onClose?: () => void;
  onEditingChange?: (isEditing: boolean) => void;
  initialEditing?: boolean;
}

export function EligibilityRuleDetailsCard({
  rule,
  onUpdated,
  onClose,
  onEditingChange,
  initialEditing = false,
}: EligibilityRuleDetailsCardProps) {
  const [isEditing, setIsEditing] = useState(initialEditing);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [logicalOperator, setLogicalOperator] = useState<LogicalOperator>(rule.logicalOperator);
  const [offeringMode, setOfferingMode] = useState<OfferingMode>(rule.offeringMode);
  const [status, setStatus] = useState<"ACTIVE" | "DRAFT">(rule.active ? "ACTIVE" : "DRAFT");
  const [description, setDescription] = useState(rule.description || "");
  const [selectedOptionIds, setSelectedOptionIds] = useState<number[]>(
    rule.selectedOptions.map((o) => o.id),
  );

  const [availableConditions, setAvailableConditions] = useState<RuleConditionDTO[]>([]);
  const [isLoadingConditions, setIsLoadingConditions] = useState(false);

  function setEditing(value: boolean) {
    setIsEditing(value);
    onEditingChange?.(value);
  }

  useEffect(() => {
    if (!isEditing) return;
    setIsLoadingConditions(true);
    getRuleConditions()
      .then(setAvailableConditions)
      .catch(() => toast.error("Failed to load conditions"))
      .finally(() => setIsLoadingConditions(false));
  }, [isEditing]);

  function toggleOption(optionId: number) {
    setSelectedOptionIds((prev) =>
      prev.includes(optionId) ? prev.filter((id) => id !== optionId) : [...prev, optionId],
    );
  }

  function handleCancel() {
    setLogicalOperator(rule.logicalOperator);
    setOfferingMode(rule.offeringMode);
    setStatus(rule.active ? "ACTIVE" : "DRAFT");
    setDescription(rule.description || "");
    setSelectedOptionIds(rule.selectedOptions.map((o) => o.id));
    setEditing(false);
  }

  async function handleSave() {
    if (selectedOptionIds.length === 0) {
      toast.error("At least one condition is required");
      return;
    }
    try {
      setIsSubmitting(true);
      const updateData: UpdateEligibilityRuleInput = {
        productId: rule.productId,
        depotId: rule.depotId,
        logicalOperator,
        offeringMode,
        selectedOptionIds,
        description,
        active: status === "ACTIVE",
      };
      await updateEligibilityRule(rule.id, updateData);
      toast.success("Eligibility rule updated");
      setEditing(false);
      onUpdated?.();
    } catch {
      toast.error("Failed to update eligibility rule");
    } finally {
      setIsSubmitting(false);
    }
  }

  const groupedOptions = rule.selectedOptions.reduce(
    (acc, opt) => {
      if (!acc[opt.conditionDisplayName]) acc[opt.conditionDisplayName] = [];
      acc[opt.conditionDisplayName].push(opt);
      return acc;
    },
    {} as Record<string, RuleConditionOptionDTO[]>,
  );

  const offeringModeBadge = OFFERING_MODE_BADGE[rule.offeringMode];

  const statusBadge = (
    <Badge
      variant={rule.active ? "secondary" : "outline"}
      className={rule.active ? "" : "border-none bg-status-draft-subtle text-status-draft"}
    >
      {rule.active ? "Active" : "Draft"}
    </Badge>
  );

  const viewConditions = (
    <div className="flex flex-col gap-1.5">
      {Object.entries(groupedOptions).map(([groupName, opts], gIdx) => (
        <div key={groupName} className="flex items-start gap-2">
          {gIdx > 0 && (
            <span className="mt-2 w-7 shrink-0 text-center text-[11px] font-bold text-muted-foreground">
              {rule.logicalOperator}
            </span>
          )}
          {gIdx === 0 && <span className="w-7 shrink-0" />}
          <div className="flex flex-1 flex-wrap items-center gap-1.5 rounded border border-border bg-muted/50 px-2.5 py-1.5">
            <Badge variant="outline" className="shrink-0 text-[11px]">
              {groupName}
            </Badge>
            <span className="text-[11px] text-muted-foreground">is</span>
            {opts.map((opt, oIdx) => (
              <div key={opt.id} className="flex items-center gap-1.5">
                {oIdx > 0 && (
                  <span className="text-[11px] text-muted-foreground">or</span>
                )}
                <Badge variant="secondary" className="text-[11px]">
                  {opt.displayName}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const editConditions = (
    <div className="flex flex-col gap-3">
      {isLoadingConditions ? (
        <span className="text-[13px] text-muted-foreground">Loading conditions…</span>
      ) : (
        availableConditions.map((group) => (
          <div key={group.id} className="flex flex-col gap-1.5">
            <span className="text-[11px] font-medium text-muted-foreground">
              {group.displayName}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {group.options.map((option, oIdx) => {
                const isSelected = selectedOptionIds.includes(option.id);
                return (
                  <div key={option.id} className="flex items-center gap-1.5">
                    {oIdx > 0 && (
                      <span className="text-[11px] text-muted-foreground">or</span>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleOption(option.id)}
                      className={cn(
                        "rounded-md border px-2.5 py-1 text-[12px] transition-colors",
                        isSelected
                          ? "border-primary bg-primary/10 font-medium text-primary"
                          : "border-border bg-muted/30 text-muted-foreground hover:bg-muted/60",
                      )}
                    >
                      {option.displayName}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );

  if (isEditing) {
    return (
      <EntityCard
        mode="edit"
        header={
          <div className="flex flex-col gap-1">
            <h2 className="text-[18px] font-semibold text-foreground">{rule.productName}</h2>
            <p className="text-[12px] text-muted-foreground">
              RUL-{String(rule.id).padStart(3, "0")} · {rule.depotName}
            </p>
          </div>
        }
        onSave={handleSave}
        onCancel={handleCancel}
        isSaving={isSubmitting}
      >
        <EntityCardRow label="Product">{rule.productName}</EntityCardRow>
        <EntityCardRow label="Depot">{rule.depotName}</EntityCardRow>
        <EntityCardRow label="Logical operator">
          <RadioOptionGroup
            options={LOGICAL_OPERATOR_OPTIONS}
            value={logicalOperator}
            onChange={(v) => setLogicalOperator(v as LogicalOperator)}
            idPrefix="edit-rule-operator"
            size="sm"
          />
        </EntityCardRow>
        <EntityCardRow label="Offering mode">
          <RadioOptionGroup
            options={OFFERING_MODE_OPTIONS}
            value={offeringMode}
            onChange={(v) => setOfferingMode(v as OfferingMode)}
            idPrefix="edit-rule-offering-mode"
            size="sm"
          />
        </EntityCardRow>
        <EntityCardRow label="Conditions" align="start">
          {editConditions}
        </EntityCardRow>
        <EntityCardRow label="Description" align="start">
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a description..."
            className="resize-none text-[13px]"
            rows={3}
          />
        </EntityCardRow>
        <EntityCardRow label="Status" last>
          <RadioOptionGroup
            options={RULE_STATUS_OPTIONS}
            value={status}
            onChange={setStatus}
            idPrefix="edit-rule-status"
            size="sm"
          />
        </EntityCardRow>
      </EntityCard>
    );
  }

  return (
    <EntityCard
      mode="view"
      title={rule.productName}
      badge={statusBadge}
      onEdit={() => setEditing(true)}
      onClose={onClose}
    >
      <EntityCardRow label="ID">
        <span className="font-mono text-[13px]">RUL-{String(rule.id).padStart(3, "0")}</span>
      </EntityCardRow>
      <EntityCardRow label="Depot">{rule.depotName}</EntityCardRow>
      <EntityCardRow label="Logical operator">
        {LOGICAL_OPERATOR_LABELS[rule.logicalOperator]}
      </EntityCardRow>
      <EntityCardRow label="Offering mode">
        <Badge variant="outline" className={offeringModeBadge.className}>
          {offeringModeBadge.label}
        </Badge>
      </EntityCardRow>
      <EntityCardRow label="Conditions" align="start">
        {rule.selectedOptions.length > 0 ? (
          viewConditions
        ) : (
          <span className="text-[13px] text-muted-foreground">—</span>
        )}
      </EntityCardRow>
      <EntityCardRow label="Description" align="start">
        <span className="text-[13px] text-muted-foreground">{rule.description || "—"}</span>
      </EntityCardRow>
      <EntityCardRow label="Created">{new Date(rule.createdAt).toLocaleDateString()}</EntityCardRow>
      <EntityCardRow label="Updated" last>
        {new Date(rule.updatedAt).toLocaleDateString()}
      </EntityCardRow>
    </EntityCard>
  );
}
