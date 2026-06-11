"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioOptionGroup } from "@/components/shared/radio-option-group";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Plus } from "lucide-react";
import { toast } from "sonner";
import type {
  Product,
  ProductAvailability,
  CreateEligibilityRuleInput,
  LogicalOperator,
  EligibilityRule,
  OfferingMode,
  RuleConditionDTO,
} from "@/lib/types";
import { RULE_STATUS_OPTIONS, LOGICAL_OPERATOR_OPTIONS, OFFERING_MODE_OPTIONS } from "@/lib/types";
import {
  createEligibilityRule,
  getProducts,
  getFilteredProductAvailability,
  getEligibilityRules,
  getRuleConditions,
} from "@/lib/api";
import { cn } from "@/lib/utils";

type Option = { label: string; value: string };

type FormValues = {
  productId: string | null;
  depotKey: string | null;
  logicalOperator: LogicalOperator;
  offeringMode: OfferingMode;
  status: "ACTIVE" | "DRAFT";
};

const itemToStringLabel = (item: Option | null) => item?.label ?? "";
const itemToStringValue = (item: Option | null) => item?.value ?? "";

export function CreateEligibilityRuleForm({
  onSuccess,
  prefilledProductId,
  prefilledDepotId,
}: {
  onSuccess: () => void;
  prefilledProductId?: number;
  prefilledDepotId?: number;
}) {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [availableDepots, setAvailableDepots] = useState<ProductAvailability[]>([]);
  const [existingRules, setExistingRules] = useState<EligibilityRule[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isLoadingDepots, setIsLoadingDepots] = useState(false);
  const [availableConditions, setAvailableConditions] = useState<RuleConditionDTO[]>([]);
  const [isLoadingConditions, setIsLoadingConditions] = useState(true);
  const [isConditionPickerOpen, setIsConditionPickerOpen] = useState(false);
  const [activeConditionGroupId, setActiveConditionGroupId] = useState<number | null>(null);

  const [selectedOptionIds, setSelectedOptionIds] = useState<number[]>([]);
  const [conditionsError, setConditionsError] = useState("");

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      productId: null,
      depotKey: null,
      logicalOperator: "AND",
      offeringMode: "OPT_IN",
      status: "ACTIVE",
    },
  });

  const selectedProductId = watch("productId");
  const logicalOperator = watch("logicalOperator");

  const productOptions = useMemo(
    () => products.map((p) => ({ label: p.name, value: p.id.toString() })),
    [products],
  );
  const depotOptions = useMemo(
    () =>
      availableDepots.map((d) => ({ label: d.depotName, value: `${d.productId}-${d.depotId}` })),
    [availableDepots],
  );
  const selectedConditionGroups = useMemo(
    () =>
      availableConditions
        .map((group) => ({
          ...group,
          selectedOptions: group.options.filter((option) => selectedOptionIds.includes(option.id)),
        }))
        .filter((group) => group.selectedOptions.length > 0),
    [availableConditions, selectedOptionIds],
  );
  const activeConditionGroup = useMemo(
    () => availableConditions.find((group) => group.id === activeConditionGroupId) ?? null,
    [availableConditions, activeConditionGroupId],
  );
  const conditionGroupOptions = useMemo(
    () =>
      availableConditions.map((group) => ({ label: group.displayName, value: String(group.id) })),
    [availableConditions],
  );

  useEffect(() => {
    setIsLoadingProducts(true);
    Promise.all([getProducts(), getEligibilityRules()])
      .then(([p, r]) => {
        setProducts(p);
        setExistingRules(r);
      })
      .catch(() => toast.error("Failed to load data"))
      .finally(() => setIsLoadingProducts(false));
  }, []);

  useEffect(() => {
    setIsLoadingConditions(true);
    getRuleConditions()
      .then(setAvailableConditions)
      .catch(() => toast.error("Failed to load conditions"))
      .finally(() => setIsLoadingConditions(false));
  }, []);

  const productPrefillDone = useRef(false);
  useEffect(() => {
    if (productPrefillDone.current || !prefilledProductId || products.length === 0) return;
    productPrefillDone.current = true;
    const id = String(prefilledProductId);
    setValue("productId", id);
    handleProductChange(id);
  }, [prefilledProductId, products]);

  const depotPrefillDone = useRef(false);
  useEffect(() => {
    if (
      depotPrefillDone.current ||
      !prefilledProductId ||
      !prefilledDepotId ||
      availableDepots.length === 0
    )
      return;
    depotPrefillDone.current = true;
    setValue("depotKey", `${prefilledProductId}-${prefilledDepotId}`);
  }, [prefilledProductId, prefilledDepotId, availableDepots]);

  async function handleProductChange(productId: string | null) {
    setValue("depotKey", null);
    setAvailableDepots([]);
    if (!productId) return;
    const product = products.find((p) => p.id === Number(productId));
    if (!product) return;
    try {
      setIsLoadingDepots(true);
      const depots = await getFilteredProductAvailability({ productName: product.name });
      const available = depots.filter(
        (d) =>
          !existingRules.some(
            (r) => r.productId === product.id && r.depotId === d.depotId && r.active,
          ),
      );
      setAvailableDepots(available);
      if (available.length === 0)
        toast.info("All depot combinations already have eligibility rules");
    } catch {
      toast.error("Failed to load depots");
    } finally {
      setIsLoadingDepots(false);
    }
  }

  function toggleOption(optionId: number) {
    setSelectedOptionIds((prev) =>
      prev.includes(optionId) ? prev.filter((id) => id !== optionId) : [...prev, optionId],
    );
    setConditionsError("");
  }

  async function onSubmit(data: FormValues) {
    if (selectedOptionIds.length === 0) {
      setConditionsError("At least one condition is required");
      return;
    }
    const product = products.find((p) => p.id === Number(data.productId))!;
    const depot = availableDepots.find((d) => `${d.productId}-${d.depotId}` === data.depotKey)!;
    try {
      await createEligibilityRule({
        productId: product.id,
        depotId: depot.depotId,
        logicalOperator: data.logicalOperator,
        offeringMode: data.offeringMode,
        selectedOptionIds,
        active: data.status === "ACTIVE",
      } satisfies CreateEligibilityRuleInput);
      toast.success("Eligibility rule created");
      onSuccess();
    } catch {
      toast.error("Failed to create eligibility rule");
    }
  }

  return (
    <Card className="min-w-0 flex-1 gap-0 py-0 shadow-(--shadow-sm)">
      <CardHeader className="gap-1 border-b border-border px-6 py-4">
        <CardTitle className="text-[14px] font-bold">Rule details</CardTitle>
        <CardDescription>
          Fields marked <span className="text-destructive">*</span> are required.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col px-0 py-0">
        {/* Product + Depot */}
        <div className="flex flex-col gap-2 px-6 py-3 sm:flex-row">
          <div className="flex flex-1 flex-col gap-2.5">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Product <span className="text-destructive">*</span>
            </label>
            <Controller
              name="productId"
              control={control}
              rules={{ required: "Please select a product." }}
              render={({ field }) => (
                <Combobox
                  items={productOptions}
                  value={productOptions.find((o) => o.value === field.value) ?? null}
                  onValueChange={(item) => {
                    const id = item?.value ?? null;
                    field.onChange(id);
                    handleProductChange(id);
                  }}
                  itemToStringLabel={itemToStringLabel}
                  itemToStringValue={itemToStringValue}
                >
                  <ComboboxInput
                    placeholder={isLoadingProducts ? "Loading..." : "Search products"}
                    className="h-9.5 w-full [&_input]:text-[13.5px]"
                    aria-invalid={!!errors.productId}
                  />
                  <ComboboxContent>
                    <ComboboxList>
                      {(item) => (
                        <ComboboxItem key={item.value} value={item}>
                          {item.label}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                    <ComboboxEmpty>
                      {isLoadingProducts ? "Loading..." : "No products found."}
                    </ComboboxEmpty>
                  </ComboboxContent>
                </Combobox>
              )}
            />
            {errors.productId && (
              <p className="text-[11.5px] text-destructive">{errors.productId.message}</p>
            )}
          </div>

          <div className="flex flex-1 flex-col gap-2.5">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Depot <span className="text-destructive">*</span>
            </label>
            <Controller
              name="depotKey"
              control={control}
              rules={{ required: "Please select a depot." }}
              render={({ field }) => (
                <Combobox
                  items={depotOptions}
                  value={depotOptions.find((o) => o.value === field.value) ?? null}
                  onValueChange={(item) => field.onChange(item?.value ?? null)}
                  itemToStringLabel={itemToStringLabel}
                  itemToStringValue={itemToStringValue}
                >
                  <ComboboxInput
                    placeholder={
                      !selectedProductId
                        ? "Select a product first"
                        : isLoadingDepots
                          ? "Loading depots..."
                          : depotOptions.length === 0
                            ? "No depots available"
                            : "Search depots"
                    }
                    className="h-9.5 w-full [&_input]:text-[13.5px]"
                    aria-invalid={!!errors.depotKey}
                    disabled={!selectedProductId}
                  />
                  <ComboboxContent>
                    <ComboboxList>
                      {(item) => (
                        <ComboboxItem key={item.value} value={item}>
                          {item.label}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                    <ComboboxEmpty>
                      {!selectedProductId ? "Select a product first" : "No depots available."}
                    </ComboboxEmpty>
                  </ComboboxContent>
                </Combobox>
              )}
            />
            {errors.depotKey && (
              <p className="text-[11.5px] text-destructive">{errors.depotKey.message}</p>
            )}
          </div>
        </div>

        {/* Logical operator */}
        <div className="flex flex-col gap-2 px-6 py-3">
          <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
            Logical operator <span className="text-destructive">*</span>
          </label>
          <Controller
            name="logicalOperator"
            control={control}
            render={({ field }) => (
              <RadioOptionGroup
                options={LOGICAL_OPERATOR_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                idPrefix="create-rule-operator"
              />
            )}
          />
          <p className="text-[11.5px] text-muted-foreground">
            {logicalOperator === "AND"
              ? "Product must match ALL conditions"
              : "Product must match ANY condition"}
          </p>
        </div>

        {/* Offering mode */}
        <div className="flex flex-col gap-2 px-6 py-3">
          <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
            Offering mode <span className="text-destructive">*</span>
          </label>
          <Controller
            name="offeringMode"
            control={control}
            render={({ field }) => (
              <RadioOptionGroup
                options={OFFERING_MODE_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                idPrefix="create-rule-offering-mode"
              />
            )}
          />
          <p className="text-[11.5px] text-muted-foreground">
            {watch("offeringMode") === "MANDATORY"
              ? "Always included — customer cannot opt out"
              : watch("offeringMode") === "OPT_IN"
                ? "Optional — customer must actively select it"
                : "Included by default — customer can remove it"}
          </p>
        </div>

        {/* Status */}
        <div className="flex flex-col gap-2 px-6 py-3">
          <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
            Status <span className="text-destructive">*</span>
          </label>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <RadioOptionGroup
                options={RULE_STATUS_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                idPrefix="create-rule-status"
              />
            )}
          />
          <p className="text-[11.5px] text-muted-foreground">
            Draft rules are saved but not evaluated. Activate when ready to enforce.
          </p>
        </div>

        {/* Conditions */}
        <div className="flex flex-col gap-3 px-6 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
                Conditions <span className="text-destructive">*</span>
              </label>
              {selectedOptionIds.length > 0 && (
                <Badge variant="secondary" className="text-[11px]">
                  {selectedOptionIds.length} selected
                </Badge>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7.75 px-3 text-[12px] font-semibold text-muted-foreground"
              onClick={() => {
                setIsConditionPickerOpen((prev) => !prev);
                if (!isConditionPickerOpen && !activeConditionGroupId && availableConditions[0]) {
                  setActiveConditionGroupId(availableConditions[0].id);
                }
              }}
              aria-expanded={isConditionPickerOpen}
            >
              <Plus className="size-3.5" />
              {isConditionPickerOpen ? "Hide options" : "Add condition"}
            </Button>
          </div>

          {conditionsError && (
            <div className="flex gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-3">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              <p className="text-[13px] text-destructive">{conditionsError}</p>
            </div>
          )}

          <div className="flex flex-col gap-2 rounded-md border border-border bg-muted/30 p-3">
            {selectedConditionGroups.length > 0 ? (
              selectedConditionGroups.map((group, gIdx) => (
                <div key={group.id} className="flex flex-wrap items-center gap-1.5">
                  {gIdx > 0 && (
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      {logicalOperator}
                    </span>
                  )}
                  <Badge variant="outline" className="text-[11px]">
                    {group.displayName}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground">is</span>
                  {group.selectedOptions.map((option, oIdx) => (
                    <div key={option.id} className="flex items-center gap-1.5">
                      {oIdx > 0 && <span className="text-[11px] text-muted-foreground">or</span>}
                      <Badge variant="secondary" className="text-[11px]">
                        {option.displayName}
                      </Badge>
                    </div>
                  ))}
                </div>
              ))
            ) : (
              <span className="text-[13px] text-muted-foreground">
                No conditions added yet. Use + Add condition to pick one.
              </span>
            )}
          </div>

          {isConditionPickerOpen && (
            <div className="flex flex-col gap-3 rounded-md border border-dashed border-border bg-muted/30 p-3">
              {isLoadingConditions ? (
                <span className="text-[13px] text-muted-foreground">Loading conditions…</span>
              ) : (
                <>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      Pick a condition group to see its options.
                    </span>
                    <Combobox
                      items={conditionGroupOptions}
                      value={
                        conditionGroupOptions.find(
                          (option) => option.value === activeConditionGroupId?.toString(),
                        ) ?? null
                      }
                      onValueChange={(item) =>
                        setActiveConditionGroupId(item ? Number(item.value) : null)
                      }
                      itemToStringLabel={itemToStringLabel}
                      itemToStringValue={itemToStringValue}
                    >
                      <ComboboxInput
                        placeholder="Choose condition group"
                        className="h-9.5 w-full [&_input]:text-[13.5px]"
                      />
                      <ComboboxContent>
                        <ComboboxList>
                          {(item) => (
                            <ComboboxItem key={item.value} value={item}>
                              {item.label}
                            </ComboboxItem>
                          )}
                        </ComboboxList>
                        <ComboboxEmpty>No condition groups found.</ComboboxEmpty>
                      </ComboboxContent>
                    </Combobox>
                  </div>

                  {activeConditionGroup ? (
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[11px] font-medium text-muted-foreground">
                        {activeConditionGroup.displayName}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {activeConditionGroup.options.map((option, oIdx) => {
                          const isSelected = selectedOptionIds.includes(option.id);
                          return (
                            <div key={option.id} className="flex items-center gap-1.5">
                              {oIdx > 0 && (
                                <span className="text-[11px] text-muted-foreground">or</span>
                              )}
                              <button
                                type="button"
                                onClick={() => toggleOption(option.id)}
                                className={cn(
                                  "rounded-md border px-2.5 py-1 text-[12px] transition-colors",
                                  isSelected
                                    ? "border-primary bg-primary/10 font-medium text-primary"
                                    : "border-border bg-background text-muted-foreground hover:bg-muted/60",
                                )}
                              >
                                {option.displayName}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <span className="text-[13px] text-muted-foreground">
                      Pick a group to view its conditions.
                    </span>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="justify-between bg-background px-6 py-4">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="outline"
              className="h-7.75 px-4 text-[13px] font-bold text-muted-foreground"
            >
              Cancel
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent size="sm">
            <AlertDialogHeader>
              <AlertDialogTitle>Discard changes?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to cancel? All entered data will be lost.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep editing</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={() => router.push("/eligibility-rules")}
              >
                Discard
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Button
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="h-7.25 px-4 text-[13px] font-bold"
        >
          {isSubmitting ? "Saving…" : "Save and continue →"}
        </Button>
      </CardFooter>
    </Card>
  );
}
