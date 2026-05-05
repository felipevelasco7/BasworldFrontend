import { CreateDepotForm } from "./_components/create-depot-form";
import { CreateDepotSteps } from "./_components/create-depot-steps";

export default function CreateDepotPage() {
  return (
    <>
      {/* Overlay dimming — same pattern as products */}
      <div className="fixed inset-y-0 left-0 z-40 hidden w-(--sw) bg-black/40 md:block" />
      <div className="fixed left-0 right-0 top-0 z-40 h-(--th) bg-black/40 md:left-(--sw)" />

      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-[22px] font-bold leading-tight tracking-[-0.44px] text-foreground">
            Create Depot
          </h1>
          <p className="mt-1.5 text-[13px] text-muted-foreground">
            Define the depot location. Configure availability and pricing in the next step.
          </p>
        </div>

        <div className="flex flex-col gap-2 lg:flex-row lg:items-start">
          <div className="lg:order-2">
            <CreateDepotSteps />
          </div>
          <div className="min-w-0 flex-1 lg:order-1">
            <CreateDepotForm />
          </div>
        </div>
      </div>
    </>
  );
}
