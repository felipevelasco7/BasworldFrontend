"use client";

import { useRouter } from "next/navigation";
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

type Status = "active" | "draft";
type OfferingMode = "mandatory" | "opt-in" | "opt-out";

type FormValues = {
  product: string | null;
  depot: string | null;
  stock: string;
  cost: string;
  price: string;
  status: Status;
  offeringMode: OfferingMode;
};

const DEPOTS: string[] = []; // populated from API
const PRODUCTS: string[] = []; // populated from API

const STATUS_OPTIONS: { value: Status; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "draft", label: "Draft" },
];

const STATUS_SELECTED_CLASSES: Record<Status, string> = {
  active: "border-primary bg-secondary text-secondary-foreground",
  draft: "border-status-draft bg-status-draft-subtle text-status-draft",
};

// Override RadioGroupItem's hardcoded data-checked:bg-primary / data-checked:border-primary
// so the indicator circle matches the pill's status color instead of always being green.
const STATUS_INDICATOR_CLASSES: Record<Status, string> = {
  active: "",
  draft: "data-checked:border-status-draft data-checked:bg-status-draft",
};

const OFFERING_MODE_OPTIONS: { value: OfferingMode; label: string }[] = [
  { value: "mandatory", label: "Mandatory" },
  { value: "opt-in", label: "Opt-in" },
  { value: "opt-out", label: "Opt-out" },
];

const OFFERING_SELECTED_CLASSES: Record<OfferingMode, string> = {
  mandatory: "border-destructive bg-destructive/10 text-destructive",
  "opt-in": "border-blue-300 bg-blue-100 text-blue-700",
  "opt-out": "border-purple-300 bg-purple-100 text-purple-700",
};

const OFFERING_INDICATOR_CLASSES: Record<OfferingMode, string> = {
  mandatory: "data-checked:border-destructive data-checked:bg-destructive",
  "opt-in": "data-checked:border-blue-500 data-checked:bg-blue-500",
  "opt-out": "data-checked:border-purple-500 data-checked:bg-purple-500",
};

const UNSELECTED = "border-border bg-card text-muted-foreground";

const DEFAULT_VALUES: FormValues = {
  product: null,
  depot: null,
  stock: "",
  cost: "",
  price: "",
  status: "draft",
  offeringMode: "mandatory",
};

export function AvailabilityForm() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting },
  } = useForm<FormValues>({ defaultValues: DEFAULT_VALUES });

  async function onSubmit(_data: FormValues) {
    try {
      // TODO: call createAvailability API
      toast.success("Availability saved");
      router.push("/availability");
    } catch (err) {
      toast.error("Failed to save availability", {
        description: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  async function onSaveAndAddAnother(_data: FormValues) {
    try {
      // TODO: call createAvailability API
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
            name="product"
            control={control}
            render={({ field }) => (
              <Combobox items={PRODUCTS} value={field.value} onValueChange={field.onChange}>
                <ComboboxInput
                  placeholder="Select a product"
                  className="h-9.5 w-full [&_input]:text-[13.5px]"
                />
                <ComboboxContent>
                  <ComboboxList>
                    {(label: string) => (
                      <ComboboxItem key={label} value={label}>
                        {label}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                  <ComboboxEmpty>No products.</ComboboxEmpty>
                </ComboboxContent>
              </Combobox>
            )}
          />
        </div>

        {/* Depot + Stock */}
        <div className="flex gap-2 px-6 py-3">
          <div className="flex flex-1 flex-col gap-2">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Depot
            </label>
            <Controller
              name="depot"
              control={control}
              render={({ field }) => (
                <Combobox items={DEPOTS} value={field.value} onValueChange={field.onChange}>
                  <ComboboxInput
                    placeholder="Select a depot"
                    className="h-9.5 w-full [&_input]:text-[13.5px]"
                  />
                  <ComboboxContent>
                    <ComboboxList>
                      {(label: string) => (
                        <ComboboxItem key={label} value={label}>
                          {label}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                    <ComboboxEmpty>No depots.</ComboboxEmpty>
                  </ComboboxContent>
                </Combobox>
              )}
            />
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Stock
            </label>
            <Input
              type="number"
              placeholder="Enter stock amount"
              className="h-9.5 text-[13.5px]"
              {...register("stock")}
            />
          </div>
        </div>

        {/* Cost + Price */}
        <div className="flex gap-2 px-6 py-3">
          <div className="flex flex-1 flex-col gap-2">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Cost
            </label>
            <Input
              type="number"
              placeholder="Enter cost amount"
              className="h-9.5 text-[13.5px]"
              {...register("cost")}
            />
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Price
            </label>
            <Input
              type="number"
              placeholder="Enter actual price"
              className="h-9.5 text-[13.5px]"
              {...register("price")}
            />
          </div>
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
              <RadioGroup
                value={field.value}
                onValueChange={field.onChange}
                className="flex flex-wrap gap-2"
              >
                {STATUS_OPTIONS.map(({ value, label }) => (
                  <div
                    key={value}
                    onClick={() => field.onChange(value)}
                    className={cn(
                      "flex h-[33.5px] cursor-pointer select-none items-center gap-2 rounded-md border px-3 text-[13px] font-medium transition-colors",
                      field.value === value ? STATUS_SELECTED_CLASSES[value] : UNSELECTED,
                    )}
                  >
                    <RadioGroupItem
                      value={value}
                      id={`status-${value}`}
                      className={cn("pointer-events-none", STATUS_INDICATOR_CLASSES[value])}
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
