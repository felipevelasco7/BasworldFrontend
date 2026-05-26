"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EligibilityRuleDetailsCard } from "@/components/eligibility-rules/eligibility-rule-details-card";
import { EligibilityRuleRow } from "@/components/eligibility-rules/eligibility-rule-row";
import type { EligibilityRule } from "@/lib/types";
import { getEligibilityRules, getEligibilityRuleById, deleteEligibilityRule, activateEligibilityRule, deactivateEligibilityRule } from "@/lib/api/eligibility-rules";
import { Search } from "lucide-react";

export default function EligibilityRulesPage() {
  const [allRules, setAllRules] = useState<EligibilityRule[]>([]);
  const [rules, setRules] = useState<EligibilityRule[]>([]);
  const [selectedRule, setSelectedRule] = useState<EligibilityRule | null>(null);
  const [isRuleEditing, setIsRuleEditing] = useState(false);
  const [openInEditMode, setOpenInEditMode] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [depotFilter, setDepotFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [depots, setDepots] = useState<string[]>([]);

  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setIsLoading(true);
      const rulesData = await getEligibilityRules();
      setAllRules(rulesData);
      setRules(rulesData);

      // Build list of unique depot names
      const depotNames = [...new Set(rulesData.map((r) => r.depotName))];
      setDepots(depotNames);
    } catch (error) {
      toast.error("We couldn't load eligibility rules.", {
        description: error instanceof Error ? error.message : "Please try again in a moment.",
      });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  function applyFilters() {
    let filtered = allRules;

    // Search by product or depot name
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (rule) =>
          rule.productName.toLowerCase().includes(query) ||
          rule.depotName.toLowerCase().includes(query),
      );
    }

    // Filter by depot
    if (depotFilter && depotFilter !== "all-depots") {
      filtered = filtered.filter((rule) => rule.depotName === depotFilter);
    }

    // Filter by status
    if (statusFilter === "active") {
      filtered = filtered.filter((rule) => rule.active);
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter((rule) => !rule.active);
    }

    setRules(filtered);
  }

  useEffect(() => {
    applyFilters();
  }, [searchQuery, depotFilter, statusFilter, allRules]);

  const handleRuleClick = async (rule: EligibilityRule) => {
    try {
      setIsLoadingDetails(true);
      const fullRule = await getEligibilityRuleById(rule.id);
      setSelectedRule(fullRule);
      setOpenInEditMode(false);
      setIsRuleEditing(false);
    } catch (error) {
      toast.error("We couldn't load this rule. Please try again.");
      console.error(error);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  async function refreshRuleAfterUpdate() {
    try {
      const allNewRules = await getEligibilityRules();
      setAllRules(allNewRules);

      // Update depot list
      const depotNames = [...new Set(allNewRules.map((r) => r.depotName))];
      setDepots(depotNames);

      if (selectedRule) {
        const updatedRule = allNewRules.find((rule) => rule.id === selectedRule.id);
        if (updatedRule) {
          setSelectedRule(updatedRule);
        }
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to refresh rules");
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8 text-muted-foreground">
        Loading eligibility rules...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Page header */}
      <div className="flex w-full items-start justify-between">
        <div>
          <h1 className="text-[22px] font-bold leading-tight text-foreground">Eligibility Rules</h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Define business conditions that determine whether a product is applicable for a given
            vehicle or sales context.
          </p>
        </div>

        <Button asChild className="h-7.75 gap-1.5 px-3 text-[13px] font-bold">
          <Link href="/eligibility-rules/create">
            <Plus size={14} strokeWidth={2.5} />
            Create Rule
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 items-end">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search rules..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Depot Filter */}
        <Select
          value={depotFilter || "all-depots"}
          onValueChange={(val) => setDepotFilter(val === "all-depots" ? "" : val)}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All depots" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all-depots">All depots</SelectItem>
            {depots.map((depot) => (
              <SelectItem key={depot} value={depot}>
                {depot}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Status Filter */}
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>

        {/* Clear filters button */}
        {(searchQuery || depotFilter || statusFilter !== "all") && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchQuery("");
              setDepotFilter("");
              setStatusFilter("all");
            }}
            className="text-muted-foreground"
          >
            <X className="w-4 h-4 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {/* Rules Grid */}
      <div className="space-y-3">
        {rules.length === 0 ? (
          <div className="border rounded-lg bg-white p-8 text-center text-muted-foreground">
            No eligibility rules found
          </div>
        ) : (
          rules.map((rule) => (
            <EligibilityRuleRow
              key={rule.id}
              rule={rule}
              onClick={() => handleRuleClick(rule)}
              onEdit={async () => {
                try {
                  setIsLoadingDetails(true);
                  const fullRule = await getEligibilityRuleById(rule.id);
                  setSelectedRule(fullRule);
                  setOpenInEditMode(true);
                  setIsRuleEditing(true);
                } catch (error) {
                  toast.error("We couldn't load this rule. Please try again.");
                  console.error(error);
                } finally {
                  setIsLoadingDetails(false);
                }
              }}
              onToggleStatus={async () => {
                try {
                  if (rule.active) {
                    await deactivateEligibilityRule(rule.id);
                    toast.success("Rule deactivated");
                  } else {
                    await activateEligibilityRule(rule.id);
                    toast.success("Rule activated");
                  }
                  await refreshRuleAfterUpdate();
                } catch (error) {
                  toast.error("We couldn't update the rule.", {
                    description: error instanceof Error ? error.message : "Please try again.",
                  });
                }
              }}
              onAddCondition={async () => {
                try {
                  const fullRule = await getEligibilityRuleById(rule.id);
                  setSelectedRule(fullRule);
                  setOpenInEditMode(true);
                  setIsRuleEditing(true);
                } catch (error) {
                  toast.error("We couldn't load this rule. Please try again.");
                }
              }}
              onDelete={async () => {
                try {
                  await deleteEligibilityRule(rule.id);
                  setAllRules((prev) => prev.filter((r) => r.id !== rule.id));
                  setRules((prev) => prev.filter((r) => r.id !== rule.id));
                  setSelectedRule(null);
                  toast.success("Eligibility rule deleted");
                } catch (error) {
                  toast.error("We couldn't delete the rule.", {
                    description: error instanceof Error ? error.message : "Please try again.",
                  });
                }
              }}
            />
          ))
        )}
      </div>

      {/* Details Modal */}
      {selectedRule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!isRuleEditing) setSelectedRule(null);
          }}
        >
          <div className="relative w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="max-h-[90vh] overflow-y-auto">
              <EligibilityRuleDetailsCard
                rule={selectedRule}
                initialEditing={openInEditMode}
                onEditingChange={setIsRuleEditing}
                onClose={() => setSelectedRule(null)}
                onUpdated={refreshRuleAfterUpdate}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
