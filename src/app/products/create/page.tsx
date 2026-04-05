import { CreateProductForm } from "./_components/create-product-form";
import { CreateProductSteps } from "./_components/create-product-steps";

export default function CreateProductPage() {
  return (
    <>
      {/*
        Targeted dim overlays — cover only the sidebar and top bar using
        the layout tokens --sw (sidebar width) and --th (topbar height).
        Only the exit path via Cancel remains available.
      */}
      {/* Sidebar overlay */}
      <div className="fixed inset-y-0 left-0 z-40 w-(--sw) bg-black/40" />
      {/* Top bar overlay */}
      <div className="fixed left-(--sw) right-0 top-0 z-40 h-(--th) bg-black/40" />

      {/* Page content — unaffected by the overlays, sits in the normal main area */}
      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-[22px] font-bold leading-tight tracking-[-0.44px] text-foreground">
            Create Product
          </h1>
          <p className="mt-1.5 text-[13px] text-muted-foreground">
            Define the product identity. Availability, pricing, and rules are configured in the next
            step.
          </p>
        </div>

        <div className="flex items-start gap-2">
          <CreateProductForm />
          <CreateProductSteps />
        </div>
      </div>
    </>
  );
}
