"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createDepot } from "@/lib/api/depots";
import type { DepotStatus } from "@/lib/types/depot";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type FormValues = {
  name: string;
  countryId: number | null;
  description: string;
  address: string;
  status: DepotStatus;
};

const STATUS_OPTIONS: { value: DepotStatus; label: string }[] = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

const STATUS_SELECTED_CLASSES: Record<DepotStatus, string> = {
  ACTIVE: "border-primary bg-secondary text-secondary-foreground",
  INACTIVE: "border-muted-foreground bg-muted text-foreground",
};

const STATUS_INDICATOR_CLASSES: Record<DepotStatus, string> = {
  ACTIVE: "",
  INACTIVE: "data-checked:border-muted-foreground data-checked:bg-muted-foreground",
};

const STATUS_UNSELECTED = "border-border bg-card text-muted-foreground";

export function CreateDepotForm() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      name: "",
      countryId: null,
      description: "",
      address: "",
      status: "ACTIVE",
    },
  });

  async function onSubmit(data: FormValues) {
    if (!data.countryId) {
      toast.error("Please select a country");
      return;
    }

    try {
      await createDepot({
        name: data.name,
        countryId: data.countryId,
        description: data.description,
        address: data.address,
        status: data.status,
      });
      toast.success("Depot created");
      router.push("/depots");
    } catch (err) {
      toast.error("Failed to create depot", {
        description: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  return (
    <Card className="min-w-0 flex-1 gap-0 py-0 shadow-(--shadow-sm)">
      <CardHeader className="gap-1 border-b border-border px-6 py-4">
        <CardTitle className="text-[14px] font-bold">Depot details</CardTitle>
        <CardDescription>
          Fields marked <span className="text-destructive">*</span> are required.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col px-0 py-0">
        <form onSubmit={handleSubmit(onSubmit)} className="w-full">
          {/* Depot name */}
          <div className="flex flex-col gap-2 px-6 py-3">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Depot name <span className="text-destructive">*</span>
            </label>
            <Input
              placeholder="e.g. London Central Hub"
              className="h-9.5 text-[13.5px]"
              aria-invalid={!!errors.name}
              {...register("name", { required: "Depot name is required." })}
            />
            {errors.name && <p className="text-[11.5px] text-destructive">{errors.name.message}</p>}
          </div>

          {/* Country */}
          <div className="flex flex-col gap-2 px-6 py-3">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Country <span className="text-destructive">*</span>
            </label>
            <Input
              placeholder="e.g. United Kingdom"
              className="h-9.5 text-[13.5px]"
              aria-invalid={!!errors.countryId}
              {...register("countryId", {
                required: "Country is required.",
                valueAsNumber: true,
              })}
            />
            {errors.countryId && (
              <p className="text-[11.5px] text-destructive">{errors.countryId.message}</p>
            )}
          </div>

          {/* Address */}
          <div className="flex flex-col gap-2 px-6 py-3">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Address
            </label>
            <Input
              placeholder="e.g. 123 Main Street, London"
              className="h-9.5 text-[13.5px]"
              {...register("address")}
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-2 px-6 py-3">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Description
            </label>
            <Textarea
              placeholder="e.g. Main distribution center for UK operations"
              className="min-h-15 text-[13.5px]"
              {...register("description")}
            />
          </div>

          {/* Status */}
          <div className="flex flex-col gap-2 px-6 py-3">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Status <span className="text-destructive">*</span>
            </label>
            <RadioGroup defaultValue="ACTIVE">
              <div className="flex gap-2">
                {STATUS_OPTIONS.map((option) => (
                  <div key={option.value} className="flex items-center gap-2">
                    <label
                      className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${
                        option.value === "ACTIVE"
                          ? STATUS_SELECTED_CLASSES[option.value]
                          : STATUS_UNSELECTED
                      }`}
                    >
                      <RadioGroupItem
                        value={option.value}
                        id={`status-${option.value}`}
                        className={STATUS_INDICATOR_CLASSES[option.value]}
                        {...register("status")}
                      />
                      {option.label}
                    </label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end gap-2 border-t border-border px-6 py-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/depots")}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="gap-2">
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              Create Depot
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
