"use client";

import { useState, useEffect, useMemo } from "react";
import { Plus, Trash2 } from "lucide-react";
import type {
  EligibilityRule,
  UpdateEligibilityRuleInput,
  CreateRuleConditionInput,
  ConditionType,
  LogicalOperator,
  RuleCondition,
  OfferingMode,
} from "@/lib/types";
import {
  LOGICAL_OPERATOR_LABELS,
  CONDITION_TYPE_LABELS,
  VEHICLE_TYPE_LABELS,
  OFFERING_MODE_LABELS,
  OFFERING_MODE_BADGE_CONFIG,
  RULE_STATUS_OPTIONS,
  LOGICAL_OPERATOR_OPTIONS,
  OFFERING_MODE_OPTIONS,
} from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioOptionGroup } from "@/components/shared/radio-option-group";
import { EntityCard, EntityCardRow } from "@/components/shared/entity-card";
import { toast } from "sonner";
import { updateEligibilityRule } from "@/lib/api/eligibility-rules";
import { getActiveBrands, getActiveSuppliers } from "@/lib/api";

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
  const [offeringMode, setOfferingMode] = useState<OfferingMode>(rule.offeringMode ?? "OPT_IN");
  const [status, setStatus] = useState<"ACTIVE" | "DRAFT">(rule.active ? "ACTIVE" : "DRAFT");
  const [description, setDescription] = useState(rule.description || "");
  const [conditions, setConditions] = useState<RuleCondition[]>(rule.conditions);
  const [currentCondition, setCurrentCondition] = useState<Partial<CreateRuleConditionInput>>({
    conditionType: "VEHICLE_TYPE",
    value: "",
  });

  const [brands, setBrands] = useState<{ id: number; name: string }[]>([]);
  const [suppliers, setSuppliers] = useState<{ id: number; name: string }[]>([]);
  const [isLoadingDropdowns, setIsLoadingDropdowns] = useState(false);

  const conditionTypeOptions = useMemo(
    () => Object.entries(CONDITION_TYPE_LABELS).map(([v, l]) => ({ label: l, value: v })),
    [],
  );
  const vehicleTypeOptions = useMemo(
    () => Object.entries(VEHICLE_TYPE_LABELS).map(([v, l]) => ({ label: l, value: v })),
    [],
  );
  const brandOptions = useMemo(() => brands.map((b) => ({ label: b.name, value: b.name })), [brands]);
  const supplierOptions = useMemo(() => suppliers.map((s) => ({ label: s.name, value: s.name })), [suppliers]);

  function setEditing(value: boolean) {
    setIsEditing(value);
    onEditingChange?.(value);
  }

  useEffect(() => {
    if (!isEditing) return;
    setIsLoadingDropdowns(true);
    Promise.all([getActiveBrands(), getActiveSuppliers()])
      .then(([b, s]) => { setBrands(b); setSuppliers(s); })
      .catch(() => toast.error("Failed to load brands and suppliers"))
      .finally(() => setIsLoadingDropdowns(false));
  }, [isEditing]);

  function handleCancel() {
    setLogicalOperator(rule.logicalOperator);
    setOfferingMode(rule.offeringMode ?? "OPT_IN");
    setStatus(rule.active ? "ACTIVE" : "DRAFT");
    setDescription(rule.description || "");
    setConditions(rule.conditions);
    setCurrentCondition({ conditionType: "VEHICLE_TYPE", value: "" });
    setEditing(false);
  }

  async function handleSave() {
    if (conditions.length === 0) {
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
        conditions: conditions.map((c) => ({
          conditionType: c.conditionType,
          value: c.value,
          description: c.description,
        })),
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

  function handleAddCondition() {
    if (!currentCondition.conditionType || !currentCondition.value) {
      toast.error("Please fill in all condition fields");
      return;
    }
    setConditions([
      ...conditions,
      {
        id: Math.random(),
        conditionType: currentCondition.conditionType as ConditionType,
        value: currentCondition.value,
        description: currentCondition.description,
      },
    ]);
    setCurrentCondition({ conditionType: "VEHICLE_TYPE", value: "" });
  }

  function renderConditionValueCombobox() {
    const type = currentCondition.conditionType as ConditionType;

    if (type === "VEHICLE_TYPE") {
      return (
        <Combobox
          items={vehicleTypeOptions}
          value={vehicleTypeOptions.find((o) => o.value === currentCondition.value) ?? null}
          onValueChange={(item) => setCurrentCondition({ ...currentCondition, value: item?.value ?? "" })}
          itemToStringLabel={itemToStringLabel}
          itemToStringValue={itemToStringValue}
        >
          <ComboboxInput placeholder="Search vehicle types" className="h-8 flex-1 [&_input]:text-[13px]" />
          <ComboboxContent>
            <ComboboxList>{(item) => <ComboboxItem key={item.value} value={item}>{item.label}</ComboboxItem>}</ComboboxList>
            <ComboboxEmpty>No results.</ComboboxEmpty>
          </ComboboxContent>
        </Combobox>
      );
    }

    if (type === "BRAND") {
      return (
        <Combobox
          items={brandOptions}
          value={brandOptions.find((o) => o.value === currentCondition.value) ?? null}
          onValueChange={(item) => setCurrentCondition({ ...currentCondition, value: item?.value ?? "" })}
          itemToStringLabel={itemToStringLabel}
          itemToStringValue={itemToStringValue}
          disabled={isLoadingDropdowns}
        >
          <ComboboxInput placeholder={isLoadingDropdowns ? "Loading..." : "Search brands"} className="h-8 flex-1 [&_input]:text-[13px]" />
          <ComboboxContent>
            <ComboboxList>{(item) => <ComboboxItem key={item.value} value={item}>{item.label}</ComboboxItem>}</ComboboxList>
            <ComboboxEmpty>No results.</ComboboxEmpty>
          </ComboboxContent>
        </Combobox>
      );
    }

    if (type === "SUPPLIER") {
      return (
        <Combobox
          items={supplierOptions}
          value={supplierOptions.find((o) => o.value === currentCondition.value) ?? null}
          onValueChange={(item) => setCurrentCondition({ ...currentCondition, value: item?.value ?? "" })}
          itemToStringLabel={itemToStringLabel}
          itemToStringValue={itemToStringValue}
          disabled={isLoadingDropdowns}
        >
          <ComboboxInput placeholder={isLoadingDropdowns ? "Loading..." : "Search suppliers"} className="h-8 flex-1 [&_input]:text-[13px]" />
          <ComboboxContent>
            <ComboboxList>{(item) => <ComboboxItem key={item.value} value={item}>{item.label}</ComboboxItem>}</ComboboxList>
            <ComboboxEmpty>No results.</ComboboxEmpty>
          </ComboboxContent>
        </Combobox>
      );
    }

    return (
      <Input
        placeholder="Enter value"
        value={currentCondition.value || ""}
        onChange={(e) => setCurrentCondition({ ...currentCondition, value: e.target.value })}
        className="h-8 flex-1 text-[13px]"
      />
    );
  }

  const statusBadge = (
    <Badge
      variant={rule.active ? "secondary" : "outline"}
      className={rule.active ? "" : "border-none bg-status-draft-subtle text-status-draft"}
    >
      {rule.active ? "Active" : "Draft"}
    </Badge>
  );

  const viewConditions = (
    <div className="flex w-full flex-col gap-1.5">
      {rule.conditions.map((condition, idx) => (
        <div key={idx} className="flex items-center gap-2">
          {idx > 0 && (
            <span className="w-7 shrink-0 text-center text-[11px] font-bold text-muted-foreground">
              {rule.logicalOperator}
            </span>
          )}
          {idx === 0 && <span className="w-7 shrink-0" />}
          <div className="flex items-center gap-2 rounded border border-border bg-muted/50 px-2.5 py-1.5">
            <Badge variant="outline" className="text-[11px]">
              {CONDITION_TYPE_LABELS[condition.conditionType]}
            </Badge>
            <span className="font-mono text-[12px] text-foreground">{condition.value}</span>
          </div>
        </div>
      ))}
    </div>
  );

  const editConditions = (
    <div className="flex w-full flex-col gap-2">
      {conditions.map((condition, idx) => (
        <div key={idx} className="flex items-start gap-2">
          {idx > 0 && (
            <span className="mt-2 w-7 shrink-0 text-center text-[11px] font-bold text-muted-foreground">
              {logicalOperator}
            </span>
          )}
          {idx === 0 && <span className="w-7 shrink-0" />}
          <div className="flex flex-1 items-center justify-between gap-2 rounded border border-border bg-muted/50 px-2.5 py-1.5">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-[11px]">
                {CONDITION_TYPE_LABELS[condition.conditionType]}
              </Badge>
              <span className="font-mono text-[12px] text-foreground">{condition.value}</span>
            </div>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-5 w-5 text-muted-foreground hover:text-destructive"
              disabled={conditions.length === 1}
              onClick={() => setConditions(conditions.filter((_, i) => i !== idx))}
            >
              <Trash2 size={12} />
            </Button>
          </div>
        </div>
      ))}

      {/* Add condition row */}
      <div className="mt-1 flex gap-2">
        <Combobox
          items={conditionTypeOptions}
          value={conditionTypeOptions.find((o) => o.value === currentCondition.conditionType) ?? null}
          onValueChange={(item) =>
            setCurrentCondition({ conditionType: (item?.value ?? "VEHICLE_TYPE") as ConditionType, value: "" })
          }
          itemToStringLabel={itemToStringLabel}
          itemToStringValue={itemToStringValue}
        >
          <ComboboxInput placeholder="Type" className="h-8 w-36 [&_input]:text-[12px]" />
          <ComboboxContent>
            <ComboboxList>{(item) => <ComboboxItem key={item.value} value={item}>{item.label}</ComboboxItem>}</ComboboxList>
            <ComboboxEmpty>No results.</ComboboxEmpty>
          </ComboboxContent>
        </Combobox>
        <div className="flex flex-1 gap-1">
          {renderConditionValueCombobox()}
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="h-8 w-8 shrink-0"
            disabled={!currentCondition.value}
            onClick={handleAddCondition}
          >
            <Plus size={13} />
          </Button>
        </div>
      </div>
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
            onChange={setOfferingMode}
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
        {rule.offeringMode ? (
          <Badge
            variant={OFFERING_MODE_BADGE_CONFIG[rule.offeringMode]?.variant}
            className={OFFERING_MODE_BADGE_CONFIG[rule.offeringMode]?.className}
          >
            {OFFERING_MODE_LABELS[rule.offeringMode]}
          </Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </EntityCardRow>
      <EntityCardRow label="Conditions" align="start">
        {viewConditions}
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
