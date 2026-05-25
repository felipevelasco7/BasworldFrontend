"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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

/**
 * EligibilityRuleForm Component
 * 
 * SOLID Principles:
 * - Single Responsibility: Handles form state and validation
 * - Open/Closed: Extensible through props
 * - Dependency Inversion: Receives callbacks instead of managing API directly
 */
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

  /**
   * Load brands and suppliers on component mount
   */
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

  /**
   * Validate form data
   */
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (conditions.length === 0) {
      newErrors.conditions = "At least one condition is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Add a new condition to the list
   */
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

  /**
   * Remove a condition from the list
   */
  const handleRemoveCondition = (index: number) => {
    setConditions(conditions.filter((_, i) => i !== index));
    toast.success("Condition removed");
  };

  /**
   * Handle form submission
   */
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
      toast.success("Eligibility rule created successfully");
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

  /**
   * Render the appropriate value input based on condition type
   */
  const renderValueInput = () => {
    const conditionType = currentCondition.conditionType as ConditionType;

    switch (conditionType) {
      case "VEHICLE_TYPE":
        return (
          <Select
            value={currentCondition.value || ""}
            onValueChange={(value) =>
              setCurrentCondition({ ...currentCondition, value })
            }
          >
            <SelectTrigger>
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
            onValueChange={(value) =>
              setCurrentCondition({ ...currentCondition, value })
            }
            disabled={isLoadingDropdowns}
          >
            <SelectTrigger>
              <SelectValue
                placeholder={
                  isLoadingDropdowns ? "Loading brands..." : "Select a brand"
                }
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
            onValueChange={(value) =>
              setCurrentCondition({ ...currentCondition, value })
            }
            disabled={isLoadingDropdowns}
          >
            <SelectTrigger>
              <SelectValue
                placeholder={
                  isLoadingDropdowns ? "Loading suppliers..." : "Select a supplier"
                }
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
            onChange={(e) =>
              setCurrentCondition({ ...currentCondition, value: e.target.value })
            }
          />
        );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Product-Depot Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>Target Product-Depot</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Product</p>
              <p className="font-medium">{productName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Depot</p>
              <p className="font-medium">{depotName}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Configuration Card */}
      <Card>
        <CardHeader>
          <CardTitle>Rule Configuration</CardTitle>
          <CardDescription>Set up how conditions will be evaluated</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Logical Operator */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Logical Operator</label>
            <Select value={logicalOperator} onValueChange={(value) => setLogicalOperator(value as LogicalOperator)}>
              <SelectTrigger>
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
            <p className="text-xs text-muted-foreground">
              {logicalOperator === "AND"
                ? "Product must match ALL conditions"
                : "Product must match ANY condition"}
            </p>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description (Optional)
            </label>
            <Textarea
              id="description"
              placeholder="Describe the purpose of this rule..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Conditions Card */}
      <Card>
        <CardHeader>
          <CardTitle>Conditions</CardTitle>
          <CardDescription>
            Define the conditions that must be met for cross-selling
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Condition List */}
          {conditions.length > 0 && (
            <div className="space-y-2 pb-4 border-b">
              {conditions.map((condition, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted rounded">
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      {CONDITION_TYPE_LABELS[condition.conditionType]}
                    </p>
                    <p className="text-sm text-muted-foreground">{condition.value}</p>
                    {condition.description && (
                      <p className="text-xs text-muted-foreground mt-1">{condition.description}</p>
                    )}
                  </div>
                  {index < conditions.length - 1 && (
                    <Badge variant="secondary" className="mx-3">
                      {LOGICAL_OPERATOR_LABELS[logicalOperator]}
                    </Badge>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveCondition(index)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Error Message */}
          {errors.conditions && (
            <div className="flex gap-2 p-3 bg-destructive/10 text-destructive rounded">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <p className="text-sm">{errors.conditions}</p>
            </div>
          )}

          {/* Add Condition Form */}
          <div className="space-y-3">
            <p className="text-sm font-medium">Add Condition</p>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground">Type</label>
                <Select
                  value={currentCondition.conditionType as string}
                  onValueChange={(value) =>
                    setCurrentCondition({ ...currentCondition, conditionType: value as ConditionType, value: "" })
                  }
                >
                  <SelectTrigger>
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
                <label className="text-sm text-muted-foreground">Value</label>
                {renderValueInput()}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="condition-description" className="text-sm text-muted-foreground">
                Description (Optional)
              </label>
              <Input
                id="condition-description"
                placeholder="Describe this condition..."
                value={currentCondition.description || ""}
                onChange={(e) =>
                  setCurrentCondition({ ...currentCondition, description: e.target.value })
                }
              />
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleAddCondition}
              className="w-full"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Condition
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Submit Buttons */}
      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting} className="flex-1">
          {isSubmitting ? "Creating..." : "Create Eligibility Rule"}
        </Button>
      </div>
    </form>
  );
}