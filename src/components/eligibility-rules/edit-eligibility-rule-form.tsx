"use client";

import { useState } from "react";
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
import { X } from "lucide-react";
import { toast } from "sonner";
import type { EligibilityRule, UpdateEligibilityRuleInput } from "@/lib/types";
import { LOGICAL_OPERATOR_LABELS } from "@/lib/types";
import { updateEligibilityRule } from "@/lib/api/eligibility-rules";

interface EditEligibilityRuleFormProps {
  rule: EligibilityRule;
  onSaved: () => void;
  onCancel: () => void;
}

export function EditEligibilityRuleForm({ rule, onSaved, onCancel }: EditEligibilityRuleFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logicalOperator, setLogicalOperator] = useState(rule.logicalOperator);
  const [description, setDescription] = useState(rule.description || "");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      setIsSubmitting(true);

      const updateData: UpdateEligibilityRuleInput = {
        productId: rule.productId,
        depotId: rule.depotId,
        logicalOperator,
        conditions: rule.conditions.map((c) => ({
          conditionType: c.conditionType,
          value: c.value,
          description: c.description,
        })),
        description,
        active: rule.active,
      };

      await updateEligibilityRule(rule.id, updateData);
      toast.success("Eligibility rule updated");
      onSaved();
    } catch (error) {
      toast.error("Failed to update eligibility rule", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border px-6 py-4">
        <h2 className="text-[18px] font-semibold text-foreground">Edit Rule</h2>
        <Button size="icon" variant="ghost" onClick={onCancel} disabled={isSubmitting}>
          <X />
        </Button>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="px-6 py-4 space-y-4">
          {/* Product & Depot Info (read-only) */}
          <div className="grid grid-cols-2 gap-4 pb-4 border-b border-border">
            <div>
              <p className="text-[12px] font-bold text-muted-foreground">Product</p>
              <p className="text-[13px] text-foreground">{rule.productName}</p>
            </div>
            <div>
              <p className="text-[12px] font-bold text-muted-foreground">Depot</p>
              <p className="text-[13px] text-foreground">{rule.depotName}</p>
            </div>
          </div>

          {/* Logical Operator */}
          <div>
            <label className="text-[13px] font-bold text-foreground">Logical Operator</label>
            <Select value={logicalOperator} onValueChange={(val: any) => setLogicalOperator(val)}>
              <SelectTrigger className="mt-1.5">
                <SelectValue placeholder="Select operator" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(LOGICAL_OPERATOR_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Conditions (read-only display) */}
          <div>
            <p className="text-[13px] font-bold text-foreground">Conditions</p>
            <div className="mt-2 space-y-2">
              {rule.conditions.map((condition, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 text-[13px] text-muted-foreground"
                >
                  <span className="bg-slate-100 px-2 py-1 rounded text-[12px] font-mono">
                    {condition.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-[13px] font-bold text-foreground">Description</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a description..."
              className="mt-1.5 resize-none"
              rows={4}
            />
          </div>
        </CardContent>

        <div className="flex gap-2 justify-end px-6 py-4 border-t border-border">
          <Button variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
