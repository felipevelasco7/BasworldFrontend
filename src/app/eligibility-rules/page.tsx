"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import DataTable, { Column } from "@/components/shared/datatable";
import { EligibilityRuleFilter } from "@/components/eligibility-rules/eligibility-rule-filter";
import { EligibilityRuleDetailsCard } from "@/components/eligibility-rules/eligibility-rule-details-card";
import { EligibilityRuleActions } from "@/components/eligibility-rules/eligibility-rule-actions";
import {
  type EligibilityRule,
  LOGICAL_OPERATOR_LABELS,
} from "@/lib/types";
import { getEligibilityRules } from "@/lib/api";

/**
 * Badge configuration for displaying status
 * Follows SOLID - Single Responsibility: Only handles styling
 */
const STATUS_BADGE_CONFIG: Record<
  string,
  {
    variant?: "default" | "secondary" | "destructive" | "outline";
    className?: string;
  }
> = {
  true: { variant: "secondary" },
  false: { className: "border-none bg-status-draft-subtle text-status-draft" },
};

/**
 * Column definitions for the data table
 * Follows SOLID - Dependency Inversion: Configurable columns
 */
const eligibilityRuleColumns: Column<EligibilityRule>[] = [
  {
    header: "Product",
    render: (item: EligibilityRule) => item.productName,
    key: "productName",
    filterable: false,
  },
  {
    header: "Depot",
    render: (item: EligibilityRule) => item.depotName,
    key: "depotName",
    filterable: false,
  },
  {
    header: "Operator",
    key: "logicalOperator",
    render: (item: EligibilityRule) => LOGICAL_OPERATOR_LABELS[item.logicalOperator],
    filterable: true,
    displayType: "badge",
    getBadgeVariant: () => "outline",
  },
  {
    header: "Conditions",
    render: (item: EligibilityRule) => `${item.conditions.length} condition(s)`,
    key: "conditions",
    filterable: false,
  },
  {
    header: "Status",
    key: "active",
    render: (item: EligibilityRule) => (item.active ? "Active" : "Inactive"),
    filterable: true,
    displayType: "badge",
    getBadgeVariant: (item) =>
      STATUS_BADGE_CONFIG[item.active.toString()].variant ?? "outline",
    getBadgeClassName: (item) =>
      STATUS_BADGE_CONFIG[item.active.toString()].className ?? "",
  },
];

/**
 * EligibilityRulesPage Component
 * 
 * SOLID Principles Applied:
 * - Single Responsibility: Manages page state and data fetching
 * - Open/Closed: Extensible through component composition
 * - Liskov Substitution: Reuses generic DataTable component
 * - Interface Segregation: Only uses necessary props
 * - Dependency Inversion: Depends on abstraction (API functions)
 * 
 * Performance Considerations:
 * - Uses React hooks for state management
 * - Implements proper error handling with toast notifications
 * - Filters are applied client-side for instant feedback
 */
export default function EligibilityRulesPage() {
  const [rules, setRules] = useState<EligibilityRule[]>([]);
  const [filteredRules, setFilteredRules] = useState<EligibilityRule[]>([]);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [selectedRule, setSelectedRule] = useState<EligibilityRule | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Filter options for the filter component
   * Defines available filter values
   */
  const filterOptions = {
    logicalOperators: ["AND", "OR"] as const,
    conditionTypes: ["VEHICLE_TYPE", "BRAND", "SUPPLIER", "COUNTRY"] as const,
  };

  /**
   * Load eligibility rules on component mount
   * Server-side data fetching would be preferred, but we use client-side
   * for interactive filtering and real-time updates
   */
  useEffect(() => {
    const loadRules = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getEligibilityRules();
        setRules(data);
        setFilteredRules(data);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load eligibility rules";
        setError(message);
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadRules();
  }, []);

  /**
   * Apply filters to rules
   * Implements case-insensitive search and multi-field filtering
   */
  const applyFilters = (newFilters: Record<string, string>) => {
    const filtered = rules.filter((rule) => {
      // Search filter: matches product or depot name
      if (newFilters.search) {
        const searchLower = newFilters.search.toLowerCase();
        const matchesSearch =
          rule.productName.toLowerCase().includes(searchLower) ||
          rule.depotName.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }

      // Logical operator filter
      if (newFilters.logicalOperator && rule.logicalOperator !== newFilters.logicalOperator) {
        return false;
      }

      // Active status filter
      if (newFilters.active) {
        const isActive = newFilters.active === "true";
        if (rule.active !== isActive) return false;
      }

      return true;
    });

    setFilteredRules(filtered);
  };

  /**
   * Handle filter changes
   * Updates both state and filtered results
   */
  const handleFiltersChange = (newFilters: Record<string, string>) => {
    setFilters(newFilters);
    applyFilters(newFilters);
  };

  /**
   * Handle row selection for details view
   */
  const handleRowClick = (rule: EligibilityRule) => {
    setSelectedRule(rule);
  };

  /**
   * Reload rules after action completion
   */
  const handleActionComplete = async () => {
    try {
      const data = await getEligibilityRules();
      setRules(data);
      applyFilters(filters);
      setSelectedRule(null);
      toast.success("Eligibility rules updated");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to reload eligibility rules";
      toast.error(message);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Eligibility Rules</h1>
          <Button disabled>
            <Plus className="w-4 h-4 mr-2" />
            Create Rule
          </Button>
        </div>
        <div className="text-center py-8 text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Eligibility Rules</h1>
        </div>
        <div className="text-center py-8 text-destructive">{error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Eligibility Rules</h1>
          <p className="text-muted-foreground mt-1">
            Manage eligibility rules for cross-selling products
          </p>
        </div>
        <Link href="/eligibility-rules/create">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Create Rule
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filter Component */}
          <EligibilityRuleFilter
            columns={eligibilityRuleColumns}
            filters={filters}
            filterOptions={filterOptions}
            onFiltersChange={handleFiltersChange}
          />

          {/* Data Table */}
          {filteredRules.length === 0 ? (
            <div className="border rounded-md bg-white p-8 text-center text-muted-foreground">
              No eligibility rules found
            </div>
          ) : (
            <DataTable
              data={filteredRules}
              columns={eligibilityRuleColumns}
              onRowClick={handleRowClick}
              getRowClassName={(rule) =>
                selectedRule?.id === rule.id ? "bg-muted/50" : ""
              }
            />
          )}

          {/* Results Summary */}
          <p className="text-sm text-muted-foreground">
            Showing {filteredRules.length} of {rules.length} eligibility rule
            {rules.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Details Panel */}
        <div className="lg:col-span-1">
          {selectedRule ? (
            <div className="sticky top-4 space-y-4">
              <EligibilityRuleDetailsCard rule={selectedRule} />
              <EligibilityRuleActions
                ruleId={selectedRule.id}
                isActive={selectedRule.active}
                onActionComplete={handleActionComplete}
              />
            </div>
          ) : (
            <div className="border rounded-md bg-muted/50 p-4 text-center text-muted-foreground sticky top-4">
              Select a rule to view details
            </div>
          )}
        </div>
      </div>
    </div>
  );
}