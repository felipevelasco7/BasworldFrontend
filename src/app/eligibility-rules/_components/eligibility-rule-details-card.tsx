"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import type {
  EligibilityRule,
  UpdateEligibilityRuleInput,
  CreateRuleConditionInput,
  ConditionType,
  LogicalOperator,
  RuleCondition,
} from "@/lib/types";
import { LOGICAL_OPERATOR_LABELS, CONDITION_TYPE_LABELS, VEHICLE_TYPE_LABELS } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioOptionGroup, type RadioOption } from "@/components/shared/radio-option-group";
import { EntityCard, EntityCardRow } from "@/components/shared/entity-card";
import { toast } from "sonner";
import { updateEligibilityRule } from "@/lib/api/eligibility-rules";
import { getActiveBrands, getActiveSuppliers } from "@/lib/api";

const ACTIVE_OPTIONS: RadioOption<"true" | "false">[] = [
  {
    value: "true",
    label: "Active",
    selectedClassName: "border-primary bg-secondary text-secondary-foreground",
  },
  {
    value: "false",
    label: "Inactive",
    selectedClassName: "border-status-draft bg-status-draft-subtle text-status-draft",
    indicatorClassName: "data-checked:border-status-draft data-checked:bg-status-draft",
  },
];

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
  const [description, setDescription] = useState(rule.description || "");
  const [active, setActive] = useState(rule.active);
  const [conditions, setConditions] = useState<RuleCondition[]>(rule.conditions);
  const [currentCondition, setCurrentCondition] = useState<Partial<CreateRuleConditionInput>>({
    conditionType: "VEHICLE_TYPE",
    value: "",
  });

  const [brands, setBrands] = useState<{ id: number; name: string }[]>([]);
  const [suppliers, setSuppliers] = useState<{ id: number; name: string }[]>([]);
  const [isLoadingDropdowns, setIsLoadingDropdowns] = useState(false);

  function setEditing(value: boolean) {
    setIsEditing(value);
    onEditingChange?.(value);
  }

  useEffect(() => {
    if (!isEditing) return;
    setIsLoadingDropdowns(true);
    Promise.all([getActiveBrands(), getActiveSuppliers()])
      .then(([b, s]) => {
        setBrands(b);
        setSuppliers(s);
      })
      .catch(() => toast.error("Failed to load brands and suppliers"))
      .finally(() => setIsLoadingDropdowns(false));
  }, [isEditing]);

  function handleCancel() {
    setLogicalOperator(rule.logicalOperator);
    setDescription(rule.description || "");
    setActive(rule.active);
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
        conditions: conditions.map((c) => ({
          conditionType: c.conditionType,
          value: c.value,
          description: c.description,
        })),
        description,
        active,
      };
      await updateEligibilityRule(rule.id, updateData);
      toast.success("Eligibility rule updated");
      setEditing(false);
      onUpdated?.();
    } catch (error) {
      toast.error("Failed to update eligibility rule", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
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

  function renderConditionValueInput() {
    switch (currentCondition.conditionType as ConditionType) {
      case "VEHICLE_TYPE":
        return (
          <Select
            value={currentCondition.value || ""}
            onValueChange={(v) => setCurrentCondition({ ...currentCondition, value: v })}
          >
            <SelectTrigger className="h-8 flex-1 text-[13px]">
              <SelectValue placeholder="Select vehicle type" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(VEHICLE_TYPE_LABELS).map(([v, l]) => (
                <SelectItem key={v} value={v}>
                  {l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case "BRAND":
        return (
          <Select
            value={currentCondition.value || ""}
            onValueChange={(v) => setCurrentCondition({ ...currentCondition, value: v })}
            disabled={isLoadingDropdowns}
          >
            <SelectTrigger className="h-8 flex-1 text-[13px]">
              <SelectValue placeholder={isLoadingDropdowns ? "Loading..." : "Select brand"} />
            </SelectTrigger>
            <SelectContent>
              {brands.map((b) => (
                <SelectItem key={b.id} value={b.name}>
                  {b.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case "SUPPLIER":
        return (
          <Select
            value={currentCondition.value || ""}
            onValueChange={(v) => setCurrentCondition({ ...currentCondition, value: v })}
            disabled={isLoadingDropdowns}
          >
            <SelectTrigger className="h-8 flex-1 text-[13px]">
              <SelectValue placeholder={isLoadingDropdowns ? "Loading..." : "Select supplier"} />
            </SelectTrigger>
            <SelectContent>
              {suppliers.map((s) => (
                <SelectItem key={s.id} value={s.name}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      default:
        return (
          <Input
            placeholder="Enter value"
            value={currentCondition.value || ""}
            onChange={(e) => setCurrentCondition({ ...currentCondition, value: e.target.value })}
            className="h-8 flex-1 text-[13px]"
          />
        );
    }
  }

  const activeBadge = (
    <Badge
      variant={rule.active ? "secondary" : "outline"}
      className={rule.active ? "" : "border-none bg-status-draft-subtle text-status-draft"}
    >
      {rule.active ? "Active" : "Inactive"}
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
      <div className="mt-1 flex gap-2">
        <Select
          value={currentCondition.conditionType || "VEHICLE_TYPE"}
          onValueChange={(v) =>
            setCurrentCondition({
              ...currentCondition,
              conditionType: v as ConditionType,
              value: "",
            })
          }
        >
          <SelectTrigger className="h-8 w-36 text-[12px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(CONDITION_TYPE_LABELS).map(([k, l]) => (
              <SelectItem key={k} value={k}>
                {l}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex flex-1 gap-1">
          {renderConditionValueInput()}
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
          <Select
            value={logicalOperator}
            onValueChange={(v) => setLogicalOperator(v as LogicalOperator)}
          >
            <SelectTrigger className="h-8 w-24 text-[13px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(LOGICAL_OPERATOR_LABELS).map(([k, l]) => (
                <SelectItem key={k} value={k}>
                  {l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
        <EntityCardRow label="Active" last>
          <RadioOptionGroup
            options={ACTIVE_OPTIONS}
            value={String(active) as "true" | "false"}
            onChange={(v) => setActive(v === "true")}
            idPrefix="edit-rule-active"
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
      badge={activeBadge}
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
