"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import { PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioOptionGroup, type RadioOption } from "@/components/shared/radio-option-group";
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
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { getProducts, createProductDepot } from "@/lib/api";
import { getAllDepots } from "@/lib/api/depots";
import type { Product, OfferingMode } from "@/lib/types";
import type { Depot } from "@/lib/types/depot";

type FormValues = {
  productId: string | null;
  depotId: string | null;
  stockQuantity: string;
  cost: string;
  price: string;
  available: boolean;
  offeringMode: OfferingMode;
};

const AVAILABLE_OPTIONS: RadioOption<"true" | "false">[] = [
  {
    value: "true",
    label: "Available",
    selectedClassName: "border-primary bg-secondary text-secondary-foreground",
  },
  {
    value: "false",
    label: "Unavailable",
    selectedClassName: "border-status-draft bg-status-draft-subtle text-status-draft",
    indicatorClassName: "data-checked:border-status-draft data-checked:bg-status-draft",
  },
];

const OFFERING_MODE_OPTIONS: RadioOption<OfferingMode>[] = [
  {
    value: "MANDATORY",
    label: "Mandatory",
    selectedClassName: "border-destructive bg-destructive/10 text-destructive",
    indicatorClassName: "data-checked:border-destructive data-checked:bg-destructive",
  },
  {
    value: "OPT_IN",
    label: "Opt-in",
    selectedClassName: "border-badge-opt-in-bg bg-badge-opt-in-bg text-badge-opt-in-fg",
    indicatorClassName: "data-checked:border-badge-opt-in-fg data-checked:bg-badge-opt-in-fg",
  },
  {
    value: "OPT_OUT",
    label: "Opt-out",
    selectedClassName: "border-badge-opt-out-bg bg-badge-opt-out-bg text-badge-opt-out-fg",
    indicatorClassName: "data-checked:border-badge-opt-out-fg data-checked:bg-badge-opt-out-fg",
  },
];

const DEFAULT_VALUES: FormValues = {
  productId: null,
  depotId: null,
  stockQuantity: "",
  cost: "",
  price: "",
  available: true,
  offeringMode: "MANDATORY",
};

export function CreateAvailabilityForm({
  onSuccess,
  prefilledProductId: prefilledProductIdProp,
}: {
  onSuccess: () => void;
  prefilledProductId?: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefilledProductId =
    prefilledProductIdProp != null ? String(prefilledProductIdProp) : searchParams.get("productId");

  const [products, setProducts] = useState<Product[]>([]);
  const [depots, setDepots] = useState<Depot[]>([]);

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch(() => toast.error("Failed to load products"));
    getAllDepots()
      .then(setDepots)
      .catch(() => toast.error("Failed to load depots"));
  }, []);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { isSubmitting, errors },
  } = useForm<FormValues>({ defaultValues: DEFAULT_VALUES });

  useEffect(() => {
    if (!prefilledProductId || products.length === 0) return;
    const match = products.find((p) => String(p.id) === prefilledProductId);
    if (match) setValue("productId", match.name);
  }, [prefilledProductId, products, setValue]);

  async function submitAvailability(data: FormValues) {
    const productId = products.find((p) => p.name === data.productId)?.id ?? 0;
    const depotId = depots.find((d) => d.name === data.depotId)?.id ?? 0;
    await createProductDepot({
      productId,
      depotId,
      stockQuantity: Number(data.stockQuantity),
      cost: Number(data.cost),
      price: Number(data.price),
      available: data.available,
      offeringMode: data.offeringMode,
    });
  }

  async function onSubmit(data: FormValues) {
    try {
      await submitAvailability(data);
      toast.success("Availability saved");
      onSuccess();
    } catch (err) {
      toast.error("Failed to save availability", {
        description: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  async function onSaveAndAddAnother(data: FormValues) {
    try {
      await submitAvailability(data);
      toast.success("Availability saved");
      reset(DEFAULT_VALUES);
    } catch (err) {
      toast.error("Failed to save availability", {
        description: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  return (
    <Card className="min-w-0 flex-1 gap-0 py-0 shadow-(--shadow-sm)">
      <CardHeader className="gap-1 border-b border-border px-6 py-4">
        <CardTitle className="text-[14px] font-bold">Availability</CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col px-0 py-0">
        {/* Product */}
        <div className="flex flex-col gap-2 px-6 py-3">
          <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
            Product <span className="text-destructive">*</span>
          </label>
          <Controller
            name="productId"
            control={control}
            rules={{ required: "Please select a product." }}
            render={({ field, fieldState }) => (
              <Combobox items={products} value={field.value} onValueChange={field.onChange}>
                <ComboboxInput
                  placeholder="Select a product"
                  className="h-9.5 w-full [&_input]:text-[13.5px]"
                  aria-invalid={fieldState.invalid}
                />
                <ComboboxContent>
                  <ComboboxList>
                    {(product: Product) => (
                      <ComboboxItem key={product.id} value={product.name}>
                        {product.name}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                  <ComboboxEmpty>No products.</ComboboxEmpty>
                </ComboboxContent>
              </Combobox>
            )}
          />
          {errors.productId && (
            <p className="text-[11.5px] text-destructive">{errors.productId.message}</p>
          )}
        </div>

        {/* Depot + Stock */}
        <div className="flex gap-2 px-6 py-3">
          <div className="flex flex-1 flex-col gap-2">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Depot <span className="text-destructive">*</span>
            </label>
            <Controller
              name="depotId"
              control={control}
              rules={{ required: "Please select a depot." }}
              render={({ field, fieldState }) => (
                <Combobox items={depots} value={field.value} onValueChange={field.onChange}>
                  <ComboboxInput
                    placeholder="Select a depot"
                    className="h-9.5 w-full [&_input]:text-[13.5px]"
                    aria-invalid={fieldState.invalid}
                  />
                  <ComboboxContent>
                    <ComboboxList>
                      {(depot: Depot) => (
                        <ComboboxItem key={depot.id} value={depot.name}>
                          {depot.name}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                    <ComboboxEmpty>No depots.</ComboboxEmpty>
                  </ComboboxContent>
                </Combobox>
              )}
            />
            {errors.depotId && (
              <p className="text-[11.5px] text-destructive">{errors.depotId.message}</p>
            )}
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Stock <span className="text-destructive">*</span>
            </label>
            <Input
              type="number"
              placeholder="Enter stock amount"
              className="h-9.5 text-[13.5px]"
              aria-invalid={!!errors.stockQuantity}
              {...register("stockQuantity", { required: "Stock quantity is required." })}
            />
            {errors.stockQuantity && (
              <p className="text-[11.5px] text-destructive">{errors.stockQuantity.message}</p>
            )}
          </div>
        </div>

        {/* Cost + Price */}
        <div className="flex gap-2 px-6 py-3">
          <div className="flex flex-1 flex-col gap-2">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Cost <span className="text-destructive">*</span>
            </label>
            <Input
              type="number"
              placeholder="Enter cost amount"
              className="h-9.5 text-[13.5px]"
              aria-invalid={!!errors.cost}
              {...register("cost", { required: "Cost is required." })}
            />
            {errors.cost && <p className="text-[11.5px] text-destructive">{errors.cost.message}</p>}
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Price <span className="text-destructive">*</span>
            </label>
            <Input
              type="number"
              placeholder="Enter actual price"
              className="h-9.5 text-[13.5px]"
              aria-invalid={!!errors.price}
              {...register("price", { required: "Price is required." })}
            />
            {errors.price && (
              <p className="text-[11.5px] text-destructive">{errors.price.message}</p>
            )}
          </div>
        </div>

        {/* Available */}
        <div className="flex flex-col gap-2 px-6 py-3">
          <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
            Available <span className="text-destructive">*</span>
          </label>
          <Controller
            name="available"
            control={control}
            render={({ field }) => (
              <RadioOptionGroup
                options={AVAILABLE_OPTIONS}
                value={String(field.value) as "true" | "false"}
                onChange={(v) => field.onChange(v === "true")}
                idPrefix="create-availability-available"
              />
            )}
          />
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
                idPrefix="create-availability-offeringMode"
              />
            )}
          />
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
              <AlertDialogAction variant="destructive" onClick={() => router.push("/availability")}>
                Discard
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleSubmit(onSaveAndAddAnother)}
            disabled={isSubmitting}
            className="h-7.25 gap-1.5 px-4 text-[13px] font-bold"
          >
            <PlusIcon size={13} />
            Save and add another
          </Button>
          <Button
            onClick={handleSubmit(onSubmit)}
            disabled={isSubmitting}
            className="h-7.25 px-4 text-[13px] font-bold"
          >
            {isSubmitting ? "Saving…" : "Save and continue →"}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
