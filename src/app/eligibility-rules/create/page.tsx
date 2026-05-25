"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { EligibilityRuleForm } from "@/components/eligibility-rules/eligibility-rule-form";
import {
  type Product,
  type ProductAvailability,
  type CreateEligibilityRuleInput,
} from "@/lib/types";
import {
  createEligibilityRule,
  getProducts,
  getFilteredProductAvailability,
} from "@/lib/api";

/**
 * CreateEligibilityRulePage Component
 * 
 * This page handles the creation of new eligibility rules.
 * It guides users through:
 * 1. Selecting a product-depot combination
 * 2. Configuring the rule with conditions
 * 
 * SOLID Principles:
 * - Single Responsibility: Step-by-step form management
 * - Dependency Inversion: Uses abstracted API functions
 */
export default function CreateEligibilityRulePage() {
  const router = useRouter();
  const [step, setStep] = useState<"select" | "configure">("select");

  // Selection state
  const [products, setProducts] = useState<Product[]>([]);
  const [productDepots, setProductDepots] = useState<ProductAvailability[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedDepot, setSelectedDepot] = useState<ProductAvailability | null>(null);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isLoadingDepots, setIsLoadingDepots] = useState(false);

  // Form state
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Load available products on component mount
   */
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setIsLoadingProducts(true);
        const data = await getProducts();
        setProducts(data);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to load products",
        );
      } finally {
        setIsLoadingProducts(false);
      }
    };

    loadProducts();
  }, []);

  /**
   * Load product depots when product is selected
   */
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
      setProductDepots(depots);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load depots",
      );
    } finally {
      setIsLoadingDepots(false);
    }
  };

  /**
   * Handle form submission
   */
  const handleFormSubmit = async (data: CreateEligibilityRuleInput) => {
    try {
      setIsSubmitting(true);
      await createEligibilityRule(data);
      toast.success("Eligibility rule created successfully!");
      router.push("/eligibility-rules");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create eligibility rule",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Step 1: Product and Depot Selection
   */
  if (step === "select") {
    return (
      <div className="space-y-4">
        <Link href="/eligibility-rules">
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>

        <Card>
          <CardHeader>
            <CardTitle>Create Eligibility Rule</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-sm text-muted-foreground">
              Select a product-depot combination to create an eligibility rule for
            </p>

            {/* Product Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Product</label>
              <Select
                value={selectedProduct?.id.toString() ?? ""}
                onValueChange={handleProductChange}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      isLoadingProducts ? "Loading products..." : "Select a product"
                    }
                  />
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
              <div className="space-y-2">
                <label className="text-sm font-medium">Depot</label>
                <Select
                  value={selectedDepot?.id.toString() ?? ""}
                  onValueChange={(depotId) => {
                    const depot = productDepots.find(
                      (d) => d.id.toString() === depotId,
                    );
                    setSelectedDepot(depot ?? null);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        isLoadingDepots
                          ? "Loading depots..."
                          : productDepots.length === 0
                            ? "No depots available"
                            : "Select a depot"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {productDepots.map((depot) => (
                      <SelectItem key={depot.id} value={depot.id.toString()}>
                        {depot.depotName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setStep("select")}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={() => setStep("configure")}
                disabled={!selectedProduct || !selectedDepot}
                className="flex-1"
              >
                Next: Configure Rule
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  /**
   * Step 2: Rule Configuration
   */
  return (
    <div className="space-y-4">
      <Button
        variant="outline"
        onClick={() => setStep("select")}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </Button>

      {selectedProduct && selectedDepot && (
        <EligibilityRuleForm
          productId={selectedProduct.id}
          productName={selectedProduct.name}
          depotId={selectedDepot.id}
          depotName={selectedDepot.depotName}
          onSubmit={handleFormSubmit}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
}