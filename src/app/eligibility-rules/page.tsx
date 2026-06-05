"use client";
// ACTUAL VERSION THAT DOESNT WORK THE FILTER STATUS
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import SearchFilter from "@/components/shared/productfilter";
import { Column } from "@/components/shared/datatable";
import { EligibilityRuleDetailsCard } from "@/components/eligibility-rules/eligibility-rule-details-card";
import { EligibilityRuleRow } from "@/components/eligibility-rules/eligibility-rule-row";
import type { EligibilityRule, FilterOptions } from "@/lib/types";
import {
  getEligibilityRules,
  getEligibilityRuleById,
  deleteEligibilityRule,
  activateEligibilityRule,
  deactivateEligibilityRule,
} from "@/lib/api/eligibility-rules";
import { useWebSocketContext,WebSocketMessage } from "@/context/websocket-context";


const eligibilityRuleColumns: Column<EligibilityRule>[] = [
  {
    header: "Depot",
    key: "depotName",
    render: (item) => item.depotName,
    filterable: true,
  },
  {
    header: "Status",
    key: "active",
    render: (item) => (item.active ? "Active" : "Draft"),
    filterable: true,
  },
];

export default function EligibilityRulesPage() {
  const [allRules, setAllRules] = useState<EligibilityRule[]>([]);
  const [rules, setRules] = useState<EligibilityRule[]>([]);
  const [selectedRule, setSelectedRule] = useState<EligibilityRule | null>(null);
  const [isRuleEditing, setIsRuleEditing] = useState(false);
  const [openInEditMode, setOpenInEditMode] = useState(false);

  const [filters, setFilters] = useState<Record<string, string>>({});

  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [refetchTrigger, setRefetchTrigger] = useState(0);

  // Build filter options from data
  const filterOptions: FilterOptions = {
    statuses: ["Active", "Draft"] as unknown as FilterOptions["statuses"],
    productTypes: [],
    depots: [...new Set(allRules.map((r) => r.depotName))],
    availability: [],
    offeringModes: [],
  };

  useEffect(() => {
    loadData();
  }, []);
  
    useEffect(() => {
    if (refetchTrigger > 0) {
      getEligibilityRules()
        .then(setRules)
        .catch((error) => {
          console.error(error);
          toast.error("Failed to refresh eligibility rules");
        });
    }
  }, [refetchTrigger]); 

    const handleEligibilityRuleUpdate = useCallback((message: WebSocketMessage) => {
    console.log("Rule update:", message);
    if (message.eventType === "UPDATE") {
      toast.info("A rule was updated");
    } else if (message.eventType === "CREATE") {
      toast.success("A new rule was created");
    } else if (message.eventType === "DELETE") {
      toast.info("A rule was deleted");
    }
    setRefetchTrigger((prev) => prev + 1);
  }, []);

  useWebSocketContext("ELIGIBILITY_RULE", handleEligibilityRuleUpdate, true);

  async function loadData() {
    try {
      setIsLoading(true);
      const rulesData = await getEligibilityRules();
      setAllRules(rulesData);
      setRules(rulesData);
    } catch (error) {
      toast.error("We couldn't load eligibility rules.", {
        description: error instanceof Error ? error.message : "Please try again in a moment.",
      });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  function applyFilters(newFilters: Record<string, string>, rulesToFilter: EligibilityRule[]) {
    let filtered = rulesToFilter;

    // Search by product or depot name
    if (newFilters.productName) {
      const query = newFilters.productName.toLowerCase();
      filtered = filtered.filter(
        (rule) =>
          rule.productName.toLowerCase().includes(query) ||
          rule.depotName.toLowerCase().includes(query),
      );
    }

    // Filter by depot
    if (newFilters.depotName) {
      filtered = filtered.filter((rule) => rule.depotName === newFilters.depotName);
    }

    // Filter by status
    if (newFilters.active === "Active") {
      filtered = filtered.filter((rule) => rule.active);
    } else if (newFilters.active === "Draft") {
      filtered = filtered.filter((rule) => !rule.active);
    }

    setRules(filtered);
  }

  function handleFiltersChange(newFilters: Record<string, string>) {
    console.log("filters received:", newFilters); // check what status value actually is
    setFilters(newFilters);
    applyFilters(newFilters, allRules);
  }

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

      if (selectedRule) {
        const updatedRule = allNewRules.find((rule) => rule.id === selectedRule.id);
        if (updatedRule) {
          setSelectedRule(updatedRule);
        }
      }

      applyFilters(filters, allNewRules);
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
      <PageHeader
        title="Eligibility Rules"
        description="Define business conditions that determine whether a product is applicable for a given vehicle or sales context."
        actions={
          <Button asChild className="h-7.75 gap-1.5 px-3 text-[13px] font-bold">
            <Link href="/eligibility-rules/create">
              <Plus size={14} strokeWidth={2.5} />
              Create Rule
            </Link>
          </Button>
        }
      />

      {/* Search & Filter */}
      <SearchFilter
        columns={eligibilityRuleColumns}
        filters={filters}
        filterOptions={filterOptions}
        onFiltersChange={handleFiltersChange}
        onSearchChange={(term) => {
          const updated = { ...filters };
          if (term) updated.productName = term;
          else delete updated.productName;
          handleFiltersChange(updated);
        }}
      />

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
