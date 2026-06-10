"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioOptionGroup, type RadioOption } from "@/components/shared/radio-option-group";

const RULE_STATUS_OPTIONS: RadioOption<"ACTIVE" | "DRAFT">[] = [
  {
    value: "ACTIVE",
    label: "Active",
    selectedClassName: "border-primary bg-secondary text-secondary-foreground",
  },
  {
    value: "DRAFT",
    label: "Draft",
    selectedClassName: "border-status-draft bg-status-draft-subtle text-status-draft",
    indicatorClassName: "data-checked:border-status-draft data-checked:bg-status-draft",
  },
];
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
import { Plus, Trash2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import type {
  Product,
  ProductAvailability,
  CreateEligibilityRuleInput,
  CreateRuleConditionInput,
  ConditionType,
  LogicalOperator,
  EligibilityRule,
  OfferingMode,
} from "@/lib/types";
import { LOGICAL_OPERATOR_LABELS, CONDITION_TYPE_LABELS, VEHICLE_TYPE_LABELS } from "@/lib/types";
import {
  createEligibilityRule,
  getProducts,
  getFilteredProductAvailability,
  getEligibilityRules,
  getActiveBrands,
  getActiveSuppliers,
} from "@/lib/api";

type Option = { label: string; value: string };

type FormValues = {
  productId: string | null;
  depotKey: string | null;
  logicalOperator: LogicalOperator;
  offeringMode: OfferingMode;
  status: "ACTIVE" | "DRAFT";
};

const LOGICAL_OPERATOR_OPTIONS: RadioOption<LogicalOperator>[] = [
  {
    value: "AND",
    label: "AND",
    selectedClassName: "border-info-border bg-info-subtle text-info",
    indicatorClassName: "data-checked:border-info data-checked:bg-info",
  },
  {
    value: "OR",
    label: "OR",
    selectedClassName: "border-status-draft bg-status-draft-subtle text-status-draft",
    indicatorClassName: "data-checked:border-status-draft data-checked:bg-status-draft",
  },
];

const OFFERING_MODE_OPTIONS: RadioOption<OfferingMode>[] = [
  {
    value: "MANDATORY",
    label: "Mandatory",
    selectedClassName: "border-badge-mandatory-fg bg-badge-mandatory-bg text-badge-mandatory-fg",
    indicatorClassName: "data-checked:border-badge-mandatory-fg data-checked:bg-badge-mandatory-fg",
  },
  {
    value: "OPT_IN",
    label: "Opt-in",
    selectedClassName: "border-badge-opt-in-fg bg-badge-opt-in-bg text-badge-opt-in-fg",
    indicatorClassName: "data-checked:border-badge-opt-in-fg data-checked:bg-badge-opt-in-fg",
  },
  {
    value: "OPT_OUT",
    label: "Opt-out",
    selectedClassName: "border-badge-opt-out-fg bg-badge-opt-out-bg text-badge-opt-out-fg",
    indicatorClassName: "data-checked:border-badge-opt-out-fg data-checked:bg-badge-opt-out-fg",
  },
];

// Helpers so Base UI shows the label in the input and filters by label
const itemToStringLabel = (item: Option | null) => item?.label ?? "";
const itemToStringValue = (item: Option | null) => item?.value ?? "";

export function CreateEligibilityRuleForm() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [availableDepots, setAvailableDepots] = useState<ProductAvailability[]>([]);
  const [existingRules, setExistingRules] = useState<EligibilityRule[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isLoadingDepots, setIsLoadingDepots] = useState(false);
  const [brands, setBrands] = useState<{ id: number; name: string }[]>([]);
  const [suppliers, setSuppliers] = useState<{ id: number; name: string }[]>([]);
  const [isLoadingDropdowns, setIsLoadingDropdowns] = useState(true);

  const [conditions, setConditions] = useState<CreateRuleConditionInput[]>([]);
  const [currentCondition, setCurrentCondition] = useState<Partial<CreateRuleConditionInput>>({
    conditionType: "VEHICLE_TYPE",
    value: "",
  });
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
  const selectedDepotKey = watch("depotKey");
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
  const conditionTypeOptions = useMemo(
    () => Object.entries(CONDITION_TYPE_LABELS).map(([v, l]) => ({ label: l, value: v })),
    [],
  );
  const vehicleTypeOptions = useMemo(
    () => Object.entries(VEHICLE_TYPE_LABELS).map(([v, l]) => ({ label: l, value: v })),
    [],
  );
  const brandOptions = useMemo(
    () => brands.map((b) => ({ label: b.name, value: b.name })),
    [brands],
  );
  const supplierOptions = useMemo(
    () => suppliers.map((s) => ({ label: s.name, value: s.name })),
    [suppliers],
  );

  useEffect(() => {
    setIsLoadingProducts(true);
    Promise.all([getProducts(), getEligibilityRules()])
      .then(([p, r]) => {
        setProducts(p);
        setExistingRules(r);
      })
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load data"))
      .finally(() => setIsLoadingProducts(false));
  }, []);

  useEffect(() => {
    setIsLoadingDropdowns(true);
    Promise.all([getActiveBrands(), getActiveSuppliers()])
      .then(([b, s]) => {
        setBrands(b);
        setSuppliers(s);
      })
      .catch(() => toast.error("Failed to load brands and suppliers"))
      .finally(() => setIsLoadingDropdowns(false));
  }, []);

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
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load depots");
    } finally {
      setIsLoadingDepots(false);
    }
  }

  function handleAddCondition() {
    if (!currentCondition.conditionType || !currentCondition.value) {
      toast.error("Please fill in all condition fields");
      return;
    }
    setConditions([
      ...conditions,
      {
        conditionType: currentCondition.conditionType as ConditionType,
        value: currentCondition.value,
      },
    ]);
    setConditionsError("");
    setCurrentCondition({ conditionType: "VEHICLE_TYPE", value: "" });
  }

  async function onSubmit(data: FormValues) {
    if (conditions.length === 0) {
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
        conditions,
        active: data.status === "ACTIVE",
      } satisfies CreateEligibilityRuleInput);
      toast.success("Eligibility rule created");
      router.push("/eligibility-rules");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create eligibility rule");
    }
  }

  function renderValueCombobox() {
    const type = currentCondition.conditionType as ConditionType;

    if (type === "VEHICLE_TYPE") {
      const selected = vehicleTypeOptions.find((o) => o.value === currentCondition.value) ?? null;
      return (
        <Combobox
          items={vehicleTypeOptions}
          value={selected}
          onValueChange={(item) =>
            setCurrentCondition({ ...currentCondition, value: item?.value ?? "" })
          }
          itemToStringLabel={itemToStringLabel}
          itemToStringValue={itemToStringValue}
        >
          <ComboboxInput
            placeholder="Search vehicle types"
            className="h-9 w-full [&_input]:text-[13px]"
          />
          <ComboboxContent>
            <ComboboxList>
              {(item) => (
                <ComboboxItem key={item.value} value={item}>
                  {item.label}
                </ComboboxItem>
              )}
            </ComboboxList>
            <ComboboxEmpty>No results.</ComboboxEmpty>
          </ComboboxContent>
        </Combobox>
      );
    }

    if (type === "BRAND") {
      const selected = brandOptions.find((o) => o.value === currentCondition.value) ?? null;
      return (
        <Combobox
          items={brandOptions}
          value={selected}
          onValueChange={(item) =>
            setCurrentCondition({ ...currentCondition, value: item?.value ?? "" })
          }
          itemToStringLabel={itemToStringLabel}
          itemToStringValue={itemToStringValue}
          disabled={isLoadingDropdowns}
        >
          <ComboboxInput
            placeholder={isLoadingDropdowns ? "Loading..." : "Search brands"}
            className="h-9 w-full [&_input]:text-[13px]"
          />
          <ComboboxContent>
            <ComboboxList>
              {(item) => (
                <ComboboxItem key={item.value} value={item}>
                  {item.label}
                </ComboboxItem>
              )}
            </ComboboxList>
            <ComboboxEmpty>No results.</ComboboxEmpty>
          </ComboboxContent>
        </Combobox>
      );
    }

    if (type === "SUPPLIER") {
      const selected = supplierOptions.find((o) => o.value === currentCondition.value) ?? null;
      return (
        <Combobox
          items={supplierOptions}
          value={selected}
          onValueChange={(item) =>
            setCurrentCondition({ ...currentCondition, value: item?.value ?? "" })
          }
          itemToStringLabel={itemToStringLabel}
          itemToStringValue={itemToStringValue}
          disabled={isLoadingDropdowns}
        >
          <ComboboxInput
            placeholder={isLoadingDropdowns ? "Loading..." : "Search suppliers"}
            className="h-9 w-full [&_input]:text-[13px]"
          />
          <ComboboxContent>
            <ComboboxList>
              {(item) => (
                <ComboboxItem key={item.value} value={item}>
                  {item.label}
                </ComboboxItem>
              )}
            </ComboboxList>
            <ComboboxEmpty>No results.</ComboboxEmpty>
          </ComboboxContent>
        </Combobox>
      );
    }

    return (
      <Input
        placeholder="Enter value"
        value={currentCondition.value || ""}
        onChange={(e) => setCurrentCondition({ ...currentCondition, value: e.target.value })}
        className="h-9 text-[13px]"
      />
    );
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
          <div className="flex items-center justify-between">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Conditions <span className="text-destructive">*</span>
            </label>
            {conditions.length > 0 && (
              <Badge variant="secondary" className="text-[11px]">
                {conditions.length} condition{conditions.length !== 1 ? "s" : ""}
              </Badge>
            )}
          </div>

          {conditions.length > 0 && (
            <div className="overflow-hidden rounded-md border border-border">
              {conditions.map((condition, index) => (
                <div key={index}>
                  {index > 0 && (
                    <div className="flex items-center gap-2 border-t border-border bg-background px-3 py-1">
                      <div className="h-px flex-1 bg-border" />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        {LOGICAL_OPERATOR_LABELS[logicalOperator]}
                      </span>
                      <div className="h-px flex-1 bg-border" />
                    </div>
                  )}
                  <div className="group flex items-center gap-3 bg-card px-3 py-2.5">
                    <Badge variant="outline" className="shrink-0 text-[11px] font-medium">
                      {CONDITION_TYPE_LABELS[condition.conditionType]}
                    </Badge>
                    <span className="text-[11px] text-muted-foreground">is</span>
                    <span className="flex-1 font-mono text-[12.5px] text-foreground">
                      {condition.value}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 shrink-0 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                      onClick={() => setConditions(conditions.filter((_, i) => i !== index))}
                    >
                      <Trash2 size={12} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {conditionsError && (
            <div className="flex gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-3">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              <p className="text-[13px] text-destructive">{conditionsError}</p>
            </div>
          )}

          {/* Inline add-condition row */}
          <div className="flex items-end gap-2 rounded-md border border-dashed border-border bg-muted/30 p-3">
            <div className="flex flex-1 flex-col gap-1.5">
              <label className="text-[11px] font-medium text-muted-foreground">Type</label>
              <Combobox
                items={conditionTypeOptions}
                value={
                  conditionTypeOptions.find((o) => o.value === currentCondition.conditionType) ??
                  null
                }
                onValueChange={(item) =>
                  setCurrentCondition({
                    conditionType: (item?.value ?? "VEHICLE_TYPE") as ConditionType,
                    value: "",
                  })
                }
                itemToStringLabel={itemToStringLabel}
                itemToStringValue={itemToStringValue}
              >
                <ComboboxInput
                  placeholder="Search types"
                  className="h-9 w-full [&_input]:text-[13px]"
                />
                <ComboboxContent>
                  <ComboboxList>
                    {(item) => (
                      <ComboboxItem key={item.value} value={item}>
                        {item.label}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                  <ComboboxEmpty>No results.</ComboboxEmpty>
                </ComboboxContent>
              </Combobox>
            </div>
            <div className="flex flex-1 flex-col gap-1.5">
              <label className="text-[11px] font-medium text-muted-foreground">Value</label>
              {renderValueCombobox()}
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleAddCondition}
              className="h-9"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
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
