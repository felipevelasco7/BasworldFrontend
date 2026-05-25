"use client";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Trash2, Power, PowerOff } from "lucide-react";
import { toast } from "sonner";
import {
  deleteEligibilityRule,
  activateEligibilityRule,
  deactivateEligibilityRule,
} from "@/lib/api";

interface EligibilityRuleActionsProps {
  ruleId: number;
  isActive: boolean;
  onActionComplete?: () => void;
}

export function EligibilityRuleActions({
  ruleId,
  isActive,
  onActionComplete,
}: EligibilityRuleActionsProps) {
  const handleDelete = async () => {
    try {
      await deleteEligibilityRule(ruleId);
      toast.success("Eligibility rule deleted successfully");
      onActionComplete?.();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete eligibility rule",
      );
    }
  };

  const handleToggleActive = async () => {
    try {
      if (isActive) {
        await deactivateEligibilityRule(ruleId);
        toast.success("Eligibility rule deactivated");
      } else {
        await activateEligibilityRule(ruleId);
        toast.success("Eligibility rule activated");
      }
      onActionComplete?.();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update eligibility rule",
      );
    }
  };

  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleToggleActive}
        title={isActive ? "Deactivate" : "Activate"}
      >
        {isActive ? (
          <PowerOff className="w-4 h-4" />
        ) : (
          <Power className="w-4 h-4" />
        )}
      </Button>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive" size="sm" title="Delete">
            <Trash2 className="w-4 h-4" />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Eligibility Rule</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this eligibility rule? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-2">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}