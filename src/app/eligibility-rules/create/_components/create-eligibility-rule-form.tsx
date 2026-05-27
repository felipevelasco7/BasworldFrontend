"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { EligibilityRuleForm } from "@/components/eligibility-rules/eligibility-rule-form";
import type { Product, ProductAvailability, CreateEligibilityRuleInput } from "@/lib/types";
import type { EligibilityRule } from "@/lib/types";
import {
  createEligibilityRule,
  getProducts,
  getFilteredProductAvailability,
  getEligibilityRules,
} from "@/lib/api";

export function CreateEligibilityRuleForm() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [availableDepots, setAvailableDepots] = useState<ProductAvailability[]>([]);
  const [existingRules, setExistingRules] = useState<EligibilityRule[]>([]);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedDepot, setSelectedDepot] = useState<ProductAvailability | null>(null);

  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isLoadingDepots, setIsLoadingDepots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setIsLoadingProducts(true);
        const [productsData, rulesData] = await Promise.all([getProducts(), getEligibilityRules()]);
        setProducts(productsData);
        setExistingRules(rulesData);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to load data");
      } finally {
        setIsLoadingProducts(false);
      }
    };

    loadInitialData();
  }, []);

  // Load depots when product changes
  const handleProductChange = async (productId: string) => {
    const product = products.find((p) => p.id === Number(productId));
    if (!product) return;

    setSelectedProduct(product);
    setSelectedDepot(null);

    try {
      setIsLoadingDepots(true);
      const depots = await getFilteredProductAvailability({
        productName: product.name,
      });

      // Filter out combinations that already have active rules
      const availableDepots = depots.filter(
        (depot) =>
          !existingRules.some(
            (rule) =>
              rule.productId === product.id && rule.depotId === depot.depotId && rule.isActive, // Only block if rule is ACTIVE
          ),
      );

      setAvailableDepots(availableDepots);

      if (availableDepots.length === 0) {
        toast.info("All depot combinations already have eligibility rules");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load depots");
    } finally {
      setIsLoadingDepots(false);
    }
  };

  const handleFormSubmit = async (data: CreateEligibilityRuleInput) => {
    try {
      setIsSubmitting(true);
      await createEligibilityRule(data);
      toast.success("Eligibility rule created successfully!");
      router.push("/eligibility-rules");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create eligibility rule");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Selection Card */}
      <Card className="py-0 shadow-(--shadow-sm)">
        <CardHeader className="border-b border-border px-6 py-4">
          <h2 className="text-[18px] font-semibold text-foreground">Select Product & Depot</h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Choose a product-depot combination. Only available combinations are shown.
          </p>
        </CardHeader>
        <CardContent className="space-y-4 px-6 py-4">
          {/* Product Selection */}
          <div>
            <label className="text-[13px] font-bold text-foreground">Product</label>
            <Select
              value={selectedProduct?.id.toString() ?? ""}
              onValueChange={handleProductChange}
            >
              <SelectTrigger className="mt-1.5">
                <SelectValue placeholder={isLoadingProducts ? "Loading..." : "Select a product"} />
              </SelectTrigger>
              <SelectContent>
                {products.map((product) => (
                  <SelectItem key={product.id} value={product.id.toString()}>
                    {product.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Depot Selection */}
          {selectedProduct && (
            <div>
              <label className="text-[13px] font-bold text-foreground">Depot</label>
              <Select
                value={selectedDepot ? `${selectedDepot.productId}-${selectedDepot.depotId}` : ""}
                onValueChange={(compositeValue) => {
                  const depot = availableDepots.find(
                    (d) => `${d.productId}-${d.depotId}` === compositeValue,
                  );
                  setSelectedDepot(depot ?? null);
                }}
              >
                <SelectTrigger className="mt-1.5">
                  <SelectValue
                    placeholder={
                      isLoadingDepots
                        ? "Loading depots..."
                        : availableDepots.length === 0
                          ? "No available depots"
                          : "Select a depot"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {availableDepots.map((depot) => (
                    <SelectItem
                      key={`${depot.productId}-${depot.depotId}`}
                      value={`${depot.productId}-${depot.depotId}`}
                    >
                      {depot.depotName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Card */}
      {selectedProduct && selectedDepot && (
        <Card className="border-l-4 border-l-blue-500 bg-blue-50 py-0 shadow-(--shadow-sm)">
          <CardContent className="flex gap-3 px-6 py-4">
            <div className="text-blue-600">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zm-11-1a1 1 0 11-2 0 1 1 0 012 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <p className="text-[13px] text-blue-900">
              <strong>{selectedProduct.name}</strong> at <strong>{selectedDepot.depotName}</strong>{" "}
              · Define the conditions under which this product applies.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Eligibility Rule Form - Always visible once product/depot selected */}
      {selectedProduct && selectedDepot && (
        <>
          <EligibilityRuleForm
            productId={selectedProduct.id}
            productName={selectedProduct.name}
            depotId={selectedDepot.depotId} // ← Use real depotId, not id
            depotName={selectedDepot.depotName}
            onSubmit={handleFormSubmit}
          />

          <Button
            variant="outline"
            onClick={() => router.push("/eligibility-rules")}
            className="w-full"
          >
            Cancel
          </Button>
        </>
      )}
    </div>
  );
}
