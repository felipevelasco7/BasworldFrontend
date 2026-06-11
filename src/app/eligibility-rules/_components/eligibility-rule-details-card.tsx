"use client";

import { useState, useEffect, type ReactNode } from "react";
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
import { OFFERING_MODE_LABELS, OFFERING_MODE_BADGE_CONFIG } from "@/lib/types/product";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { RadioOptionGroup } from "@/components/shared/radio-option-group";
import { EntityCard, EntityCardRow } from "@/components/shared/entity-card";
import { toast } from "sonner";
import { updateEligibilityRule, getRuleConditions } from "@/lib/api";
import { cn } from "@/lib/utils";

type Option = { label: string; value: string };

const itemToStringLabel = (item: Option | null) => item?.label ?? "";
const itemToStringValue = (item: Option | null) => item?.value ?? "";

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
  const [selectedOptionIds, setSelectedOptionIds] = useState<number[]>(
    rule.selectedOptions.map((o) => o.id),
  );
  const [isConditionPickerOpen, setIsConditionPickerOpen] = useState(false);
  const [activeConditionGroupId, setActiveConditionGroupId] = useState<number | null>(null);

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

  useEffect(() => {
    if (!isConditionPickerOpen || activeConditionGroupId || availableConditions.length === 0)
      return;
    setActiveConditionGroupId(availableConditions[0].id);
  }, [isConditionPickerOpen, activeConditionGroupId, availableConditions]);

  function toggleOption(optionId: number) {
    setSelectedOptionIds((prev) =>
      prev.includes(optionId) ? prev.filter((id) => id !== optionId) : [...prev, optionId],
    );
  }

  function handleCancel() {
    setLogicalOperator(rule.logicalOperator);
    setOfferingMode(rule.offeringMode);
    setStatus(rule.active ? "ACTIVE" : "DRAFT");
    setSelectedOptionIds(rule.selectedOptions.map((o) => o.id));
    setIsConditionPickerOpen(false);
    setActiveConditionGroupId(null);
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
        active: status === "ACTIVE",
      };
      await updateEligibilityRule(rule.id, updateData);
      toast.success("Eligibility rule updated");
      setIsConditionPickerOpen(false);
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
  const selectedConditions = Object.entries(groupedOptions);
  const logicalOperatorBadgeClass =
    logicalOperator === "AND"
      ? "border-none bg-info-subtle text-info"
      : "border-none bg-status-draft-subtle text-status-draft";
  const editSelectedConditions = availableConditions
    .map((group) => ({
      ...group,
      selectedOptions: group.options.filter((option) => selectedOptionIds.includes(option.id)),
    }))
    .filter((group) => group.selectedOptions.length > 0);
  const activeConditionGroup =
    availableConditions.find((group) => group.id === activeConditionGroupId) ?? null;
  const conditionGroupOptions = availableConditions.map((group) => ({
    label: group.displayName,
    value: String(group.id),
  }));

  function openConditionPicker() {
    setIsConditionPickerOpen(true);
    if (!activeConditionGroupId && availableConditions[0]) {
      setActiveConditionGroupId(availableConditions[0].id);
    }
  }

  const statusBadge = (
    <Badge
      variant={rule.active ? "secondary" : "outline"}
      className={rule.active ? "" : "border-none bg-status-draft-subtle text-status-draft"}
    >
      {rule.active ? "Active" : "Draft"}
    </Badge>
  );

  function renderConditionRows(
    groups: Array<{
      groupName: string;
      options: RuleConditionOptionDTO[];
    }>,
    operator: LogicalOperator,
    renderOption: (option: RuleConditionOptionDTO) => ReactNode,
  ) {
    return (
      <div className="flex flex-col gap-2">
        {groups.map((group, gIdx) => (
          <div
            key={group.groupName}
            className="flex gap-3 rounded-md border border-border bg-muted/30 p-3"
          >
            <div className="flex w-12 shrink-0 items-start justify-center pt-0.5">
              {gIdx > 0 ? (
                <Badge variant="outline" className={logicalOperatorBadgeClass}>
                  {LOGICAL_OPERATOR_LABELS[operator]}
                </Badge>
              ) : (
                <span className="h-6" />
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
              <Badge variant="outline" className="text-[11px]">
                {group.groupName}
              </Badge>
              <span className="text-[11px] text-muted-foreground">is</span>
              {group.options.map((option, oIdx) => (
                <div key={option.id} className="flex items-center gap-1.5">
                  {oIdx > 0 && <span className="text-[11px] text-muted-foreground">or</span>}
                  {renderOption(option)}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  function renderConditionsSection(
    groups: Array<{
      groupName: string;
      options: RuleConditionOptionDTO[];
    }>,
    operator: LogicalOperator,
    renderOption: (option: RuleConditionOptionDTO) => ReactNode,
  ) {
    return (
      <div className="flex flex-col gap-2">
        {groups.length > 0 ? (
          renderConditionRows(groups, operator, renderOption)
        ) : (
          <span className="text-[13px] text-muted-foreground">—</span>
        )}
      </div>
    );
  }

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
        <div className="border-b border-border py-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] font-bold text-foreground">Conditions</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                if (isConditionPickerOpen) {
                  setIsConditionPickerOpen(false);
                  return;
                }
                openConditionPicker();
              }}
              className="h-7 w-7 px-0 text-[14px] font-semibold text-muted-foreground"
              aria-expanded={isConditionPickerOpen}
              aria-label={isConditionPickerOpen ? "Hide condition options" : "Add condition"}
            >
              {isConditionPickerOpen ? "−" : "+"}
            </Button>
          </div>

          <div className="mt-3 flex min-w-0 flex-1 flex-col gap-3">
            {renderConditionsSection(
              editSelectedConditions.map((group) => ({
                groupName: group.displayName,
                options: group.selectedOptions,
              })),
              logicalOperator,
              (option) => (
                <Badge variant="secondary" className="text-[11px]">
                  {option.displayName}
                </Badge>
              ),
            )}

            {isConditionPickerOpen && (
              <div className="flex flex-col gap-3 rounded-md border border-dashed border-border bg-muted/30 p-3">
                {isLoadingConditions ? (
                  <span className="text-[13px] text-muted-foreground">Loading conditions…</span>
                ) : (
                  <>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[11px] font-medium text-muted-foreground">
                        Pick a condition group to see its options.
                      </span>
                      <Combobox
                        items={conditionGroupOptions}
                        value={
                          conditionGroupOptions.find(
                            (option) => option.value === activeConditionGroupId?.toString(),
                          ) ?? null
                        }
                        onValueChange={(item) =>
                          setActiveConditionGroupId(item ? Number(item.value) : null)
                        }
                        itemToStringLabel={itemToStringLabel}
                        itemToStringValue={itemToStringValue}
                      >
                        <ComboboxInput
                          placeholder="Choose condition group"
                          className="h-9.5 w-full [&_input]:text-[13.5px]"
                        />
                        <ComboboxContent>
                          <ComboboxList>
                            {(item) => (
                              <ComboboxItem key={item.value} value={item}>
                                {item.label}
                              </ComboboxItem>
                            )}
                          </ComboboxList>
                          <ComboboxEmpty>No condition groups found.</ComboboxEmpty>
                        </ComboboxContent>
                      </Combobox>
                    </div>

                    {activeConditionGroup ? (
                      renderConditionRows(
                        [
                          {
                            groupName: activeConditionGroup.displayName,
                            options: activeConditionGroup.options,
                          },
                        ],
                        logicalOperator,
                        (option) => {
                          const isSelected = selectedOptionIds.includes(option.id);
                          return (
                            <button
                              type="button"
                              onClick={() => toggleOption(option.id)}
                              className={cn(
                                "rounded-md border px-2.5 py-1 text-[12px] transition-colors",
                                isSelected
                                  ? "border-primary bg-primary/10 font-medium text-primary"
                                  : "border-border bg-background text-muted-foreground hover:bg-muted/60",
                              )}
                            >
                              {option.displayName}
                            </button>
                          );
                        },
                      )
                    ) : (
                      <span className="text-[13px] text-muted-foreground">
                        Pick a group to view its conditions.
                      </span>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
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
        <Badge variant="outline" className={logicalOperatorBadgeClass}>
          {LOGICAL_OPERATOR_LABELS[rule.logicalOperator]}
        </Badge>
      </EntityCardRow>
      <EntityCardRow label="Offering mode">
        <Badge className={OFFERING_MODE_BADGE_CONFIG[rule.offeringMode].className}>
          {OFFERING_MODE_LABELS[rule.offeringMode]}
        </Badge>
      </EntityCardRow>
      <div className="border-b border-border py-3">
        <p className="text-[13px] font-bold text-foreground">Conditions</p>
        <div className="mt-3 flex min-w-0 flex-1 flex-col gap-3">
          {renderConditionsSection(
            selectedConditions.map(([groupName, options]) => ({ groupName, options })),
            rule.logicalOperator,
            (option) => (
              <Badge variant="secondary" className="text-[11px]">
                {option.displayName}
              </Badge>
            ),
          )}
        </div>
      </div>
    </EntityCard>
  );
}
