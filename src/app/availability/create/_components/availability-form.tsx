"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import { PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
import { cn } from "@/lib/utils";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { getProducts, getDepots, createProductDepot } from "@/lib/api";
import type { Product, Depot, OfferingMode } from "@/lib/types";

type FormValues = {
  productId: string | null;
  depotId: string | null;
  stockQuantity: string;
  cost: string;
  price: string;
  available: boolean;
  offeringMode: OfferingMode;
};

const AVAILABLE_OPTIONS: { value: boolean; label: string }[] = [
  { value: true, label: "Available" },
  { value: false, label: "Unavailable" },
];

const AVAILABLE_SELECTED_CLASSES: Record<string, string> = {
  true: "border-primary bg-secondary text-secondary-foreground",
  false: "border-status-draft bg-status-draft-subtle text-status-draft",
};

const AVAILABLE_INDICATOR_CLASSES: Record<string, string> = {
  true: "",
  false: "data-checked:border-status-draft data-checked:bg-status-draft",
};

const OFFERING_MODE_OPTIONS: { value: OfferingMode; label: string }[] = [
  { value: "MANDATORY", label: "Mandatory" },
  { value: "OPT_IN", label: "Opt-in" },
  { value: "OPT_OUT", label: "Opt-out" },
];

const OFFERING_SELECTED_CLASSES: Record<OfferingMode, string> = {
  MANDATORY: "border-destructive bg-destructive/10 text-destructive",
  OPT_IN: "border-blue-300 bg-blue-100 text-blue-700",
  OPT_OUT: "border-purple-300 bg-purple-100 text-purple-700",
};

const OFFERING_INDICATOR_CLASSES: Record<OfferingMode, string> = {
  MANDATORY: "data-checked:border-destructive data-checked:bg-destructive",
  OPT_IN: "data-checked:border-blue-500 data-checked:bg-blue-500",
  OPT_OUT: "data-checked:border-purple-500 data-checked:bg-purple-500",
};

const UNSELECTED = "border-border bg-card text-muted-foreground";

const DEFAULT_VALUES: FormValues = {
  productId: null,
  depotId: null,
  stockQuantity: "",
  cost: "",
  price: "",
  available: true,
  offeringMode: "MANDATORY",
};

export function AvailabilityForm() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [depots, setDepots] = useState<Depot[]>([]);

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch(() => toast.error("Failed to load products"));
    getDepots()
      .then(setDepots)
      .catch(() => toast.error("Failed to load depots"));
  }, []);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<FormValues>({ defaultValues: DEFAULT_VALUES });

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
      router.push("/availability");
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
            {errors.cost && (
              <p className="text-[11.5px] text-destructive">{errors.cost.message}</p>
            )}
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
              <RadioGroup
                value={String(field.value)}
                onValueChange={(v) => field.onChange(v === "true")}
                className="flex flex-wrap gap-2"
              >
                {AVAILABLE_OPTIONS.map(({ value, label }) => (
                  <div
                    key={String(value)}
                    onClick={() => field.onChange(value)}
                    className={cn(
                      "flex h-[33.5px] cursor-pointer select-none items-center gap-2 rounded-md border px-3 text-[13px] font-medium transition-colors",
                      field.value === value
                        ? AVAILABLE_SELECTED_CLASSES[String(value)]
                        : UNSELECTED,
                    )}
                  >
                    <RadioGroupItem
                      value={String(value)}
                      id={`available-${value}`}
                      className={cn(
                        "pointer-events-none",
                        AVAILABLE_INDICATOR_CLASSES[String(value)],
                      )}
                    />
                    {label}
                  </div>
                ))}
              </RadioGroup>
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
              <RadioGroup
                value={field.value}
                onValueChange={field.onChange}
                className="flex flex-wrap gap-2"
              >
                {OFFERING_MODE_OPTIONS.map(({ value, label }) => (
                  <div
                    key={value}
                    onClick={() => field.onChange(value)}
                    className={cn(
                      "flex h-[33.5px] cursor-pointer select-none items-center gap-2 rounded-md border px-3 text-[13px] font-medium transition-colors",
                      field.value === value ? OFFERING_SELECTED_CLASSES[value] : UNSELECTED,
                    )}
                  >
                    <RadioGroupItem
                      value={value}
                      id={`offeringMode-${value}`}
                      className={cn("pointer-events-none", OFFERING_INDICATOR_CLASSES[value])}
                    />
                    {label}
                  </div>
                ))}
              </RadioGroup>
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
