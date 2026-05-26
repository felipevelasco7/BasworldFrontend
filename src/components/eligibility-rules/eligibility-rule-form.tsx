"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import {
  LOGICAL_OPERATOR_LABELS,
  CONDITION_TYPE_LABELS,
  VEHICLE_TYPE_LABELS,
  type CreateEligibilityRuleInput,
  type CreateRuleConditionInput,
  type LogicalOperator,
  type ConditionType,
} from "@/lib/types";
import { getActiveBrands, getActiveSuppliers } from "@/lib/api";

interface EligibilityRuleFormProps {
  productId: number;
  productName: string;
  depotId: number;
  depotName: string;
  onSubmit: (data: CreateEligibilityRuleInput) => Promise<void>;
  isSubmitting?: boolean;
}

export function EligibilityRuleForm({
  productId,
  productName,
  depotId,
  depotName,
  onSubmit,
  isSubmitting = false,
}: EligibilityRuleFormProps) {
  const [logicalOperator, setLogicalOperator] = useState<LogicalOperator>("AND");
  const [description, setDescription] = useState("");
  const [conditions, setConditions] = useState<CreateRuleConditionInput[]>([]);
  const [currentCondition, setCurrentCondition] = useState<Partial<CreateRuleConditionInput>>({
    conditionType: "VEHICLE_TYPE",
    value: "TRUCK",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Dropdown data state
  const [brands, setBrands] = useState<{ id: number; name: string }[]>([]);
  const [suppliers, setSuppliers] = useState<{ id: number; name: string }[]>([]);
  const [isLoadingDropdowns, setIsLoadingDropdowns] = useState(true);

  useEffect(() => {
    const loadDropdownData = async () => {
      try {
        setIsLoadingDropdowns(true);
        const [brandsData, suppliersData] = await Promise.all([
          getActiveBrands(),
          getActiveSuppliers(),
        ]);
        setBrands(brandsData);
        setSuppliers(suppliersData);
      } catch (error) {
        toast.error("Failed to load brands and suppliers");
        console.error(error);
      } finally {
        setIsLoadingDropdowns(false);
      }
    };

    loadDropdownData();
  }, []);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (conditions.length === 0) {
      newErrors.conditions = "At least one condition is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddCondition = () => {
    if (!currentCondition.conditionType || !currentCondition.value) {
      toast.error("Please fill in all condition fields");
      return;
    }

    const newCondition: CreateRuleConditionInput = {
      conditionType: currentCondition.conditionType as ConditionType,
      value: currentCondition.value,
      description: currentCondition.description,
    };

    setConditions([...conditions, newCondition]);
    setCurrentCondition({ conditionType: "VEHICLE_TYPE", value: "TRUCK" });
    toast.success("Condition added");
  };

  const handleRemoveCondition = (index: number) => {
    setConditions(conditions.filter((_, i) => i !== index));
    toast.success("Condition removed");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit({
        productId,
        depotId,
        logicalOperator,
        description,
        conditions,
        active: true,
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create rule");
    }
  };

  const vehicleTypes = Object.entries(VEHICLE_TYPE_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  const conditionTypes = Object.entries(CONDITION_TYPE_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  const renderValueInput = () => {
    const conditionType = currentCondition.conditionType as ConditionType;

    switch (conditionType) {
      case "VEHICLE_TYPE":
        return (
          <Select
            value={currentCondition.value || ""}
            onValueChange={(value) => setCurrentCondition({ ...currentCondition, value })}
          >
            <SelectTrigger className="border-slate-200 bg-slate-50">
              <SelectValue placeholder="Select a vehicle type" />
            </SelectTrigger>
            <SelectContent>
              {vehicleTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case "BRAND":
        return (
          <Select
            value={currentCondition.value || ""}
            onValueChange={(value) => setCurrentCondition({ ...currentCondition, value })}
            disabled={isLoadingDropdowns}
          >
            <SelectTrigger className="border-slate-200 bg-slate-50">
              <SelectValue
                placeholder={isLoadingDropdowns ? "Loading brands..." : "Select a brand"}
              />
            </SelectTrigger>
            <SelectContent>
              {brands.map((brand) => (
                <SelectItem key={brand.id} value={brand.name}>
                  {brand.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case "SUPPLIER":
        return (
          <Select
            value={currentCondition.value || ""}
            onValueChange={(value) => setCurrentCondition({ ...currentCondition, value })}
            disabled={isLoadingDropdowns}
          >
            <SelectTrigger className="border-slate-200 bg-slate-50">
              <SelectValue
                placeholder={isLoadingDropdowns ? "Loading suppliers..." : "Select a supplier"}
              />
            </SelectTrigger>
            <SelectContent>
              {suppliers.map((supplier) => (
                <SelectItem key={supplier.id} value={supplier.name}>
                  {supplier.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case "COUNTRY":
      default:
        return (
          <Input
            placeholder="Enter value"
            value={currentCondition.value || ""}
            onChange={(e) => setCurrentCondition({ ...currentCondition, value: e.target.value })}
            className="border-slate-200 bg-slate-50"
          />
        );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Configuration Card */}
      <Card className="border-0 bg-white shadow-sm">
        <CardHeader className="border-b border-slate-200 pb-4">
          <h2 className="text-lg font-semibold text-slate-900">Rule Configuration</h2>
          <p className="mt-1 text-sm text-slate-600">Set up how conditions will be evaluated</p>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          {/* Logical Operator */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-900">Logical Operator</label>
            <Select
              value={logicalOperator}
              onValueChange={(value) => setLogicalOperator(value as LogicalOperator)}
            >
              <SelectTrigger className="border-slate-200 bg-slate-50 w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(LOGICAL_OPERATOR_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-slate-500">
              {logicalOperator === "AND"
                ? "Product must match ALL conditions"
                : "Product must match ANY condition"}
            </p>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label htmlFor="description" className="block text-sm font-medium text-slate-900">
              Description (Optional)
            </label>
            <Textarea
              id="description"
              placeholder="Describe the purpose of this rule..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="border-slate-200 bg-slate-50"
            />
          </div>
        </CardContent>
      </Card>

      {/* Conditions Card */}
      <Card className="border-0 bg-white shadow-sm">
        <CardHeader className="border-b border-slate-200 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Conditions</h2>
              <p className="mt-1 text-sm text-slate-600">Define the conditions that must be met</p>
            </div>
            {conditions.length > 0 && (
              <Badge variant="secondary" className="bg-slate-100 text-slate-700">
                {conditions.length} condition{conditions.length !== 1 ? "s" : ""}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          {/* Condition List */}
          {conditions.length > 0 && (
            <div className="space-y-3 pb-6 border-b border-slate-200">
              {conditions.map((condition, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex-1">
                    {index > 0 && (
                      <div className="mb-2 flex items-center gap-2">
                        <div className="rounded bg-blue-50 px-2 py-1 text-xs font-bold text-blue-600">
                          {LOGICAL_OPERATOR_LABELS[logicalOperator]}
                        </div>
                      </div>
                    )}
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-slate-500">
                        {CONDITION_TYPE_LABELS[condition.conditionType]}
                      </p>
                      <p className="font-mono text-sm text-slate-900">
                        {condition.conditionType} ={" "}
                        <span className="font-semibold text-green-600">{condition.value}</span>
                      </p>
                      {condition.description && (
                        <p className="text-xs text-slate-600 italic">{condition.description}</p>
                      )}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveCondition(index)}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Error Message */}
          {errors.conditions && (
            <div className="flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
              <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-600" />
              <p className="text-sm text-red-600">{errors.conditions}</p>
            </div>
          )}

          {/* Add Condition Form */}
          <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-900">Add Condition</p>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-600">Type</label>
                <Select
                  value={currentCondition.conditionType as string}
                  onValueChange={(value) =>
                    setCurrentCondition({
                      ...currentCondition,
                      conditionType: value as ConditionType,
                      value: "",
                    })
                  }
                >
                  <SelectTrigger className="border-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {conditionTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-600">Value</label>
                {renderValueInput()}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="condition-description" className="text-xs font-medium text-slate-600">
                Description (Optional)
              </label>
              <Input
                id="condition-description"
                placeholder="Describe this condition..."
                value={currentCondition.description || ""}
                onChange={(e) =>
                  setCurrentCondition({ ...currentCondition, description: e.target.value })
                }
                className="border-slate-200 bg-white"
              />
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleAddCondition}
              className="w-full border-slate-200"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Condition
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Submit Buttons */}
      <div className="flex gap-3 pt-6">
        <Button
          type="submit"
          disabled={isSubmitting || conditions.length === 0}
          className="flex-1 bg-green-600 hover:bg-green-700"
        >
          {isSubmitting ? "Creating..." : "Create Eligibility Rule"}
        </Button>
      </div>
    </form>
  );
}
