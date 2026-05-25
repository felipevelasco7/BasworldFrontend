"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Copy, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  LOGICAL_OPERATOR_LABELS,
  CONDITION_TYPE_LABELS,
  VEHICLE_TYPE_LABELS,
  type EligibilityRule,
  type VehicleType,
} from "@/lib/types";

interface EligibilityRuleDetailsCardProps {
  rule: EligibilityRule;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function EligibilityRuleDetailsCard({
  rule,
  onEdit,
  onDelete,
}: EligibilityRuleDetailsCardProps) {
  const handleCopyJson = () => {
    const json = JSON.stringify(rule, null, 2);
    navigator.clipboard.writeText(json);
    toast.success("Rule copied to clipboard");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">
              {rule.productName} <span className="text-muted-foreground text-sm">in</span>{" "}
              {rule.depotName}
            </CardTitle>
            <CardDescription className="mt-1">Rule ID: {rule.id}</CardDescription>
            {rule.description && (
              <p className="text-sm text-muted-foreground mt-2">{rule.description}</p>
            )}
          </div>
          <div className="flex gap-2">
            <Badge variant={rule.active ? "secondary" : "outline"}>
              {rule.active ? "Active" : "Inactive"}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Logical Operator Section */}
        <div className="border-t pt-4">
          <p className="text-sm font-semibold text-muted-foreground">Logical Operator</p>
          <Badge variant="outline" className="mt-2">
            {LOGICAL_OPERATOR_LABELS[rule.logicalOperator]}
          </Badge>
        </div>

        {/* Conditions Section */}
        <div className="border-t pt-4">
          <p className="text-sm font-semibold text-muted-foreground mb-3">Conditions</p>
          <div className="space-y-2">
            {rule.conditions.map((condition, index) => (
              <div key={condition.id} className="flex items-center gap-2 p-3 bg-muted rounded">
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {CONDITION_TYPE_LABELS[condition.conditionType]}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {condition.conditionType === "VEHICLE_TYPE"
                      ? VEHICLE_TYPE_LABELS[condition.value as VehicleType]
                      : condition.value}
                  </p>
                  {condition.description && (
                    <p className="text-xs text-muted-foreground mt-1">{condition.description}</p>
                  )}
                </div>
                {index < rule.conditions.length - 1 && (
                  <Badge variant="secondary" className="ml-auto">
                    {LOGICAL_OPERATOR_LABELS[rule.logicalOperator]}
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Metadata Section */}
        <div className="border-t pt-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Created</p>
              <p className="font-medium">{formatDate(rule.createdAt)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Updated</p>
              <p className="font-medium">{formatDate(rule.updatedAt)}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="border-t pt-4 flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyJson}
            className="flex-1"
          >
            <Copy className="w-4 h-4 mr-2" />
            Copy
          </Button>
          {onEdit && (
            <Button
              variant="outline"
              size="sm"
              onClick={onEdit}
              className="flex-1"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
          )}
          {onDelete && (
            <Button
              variant="destructive"
              size="sm"
              onClick={onDelete}
              className="flex-1"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}